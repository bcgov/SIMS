import { Injectable } from "@nestjs/common";
import jsonata from "jsonata";
import {
  CompiledProgramDataAdaptation,
  ProgramDataAdaptationConfiguration,
} from "./education-program-data-adaptation.models";

/**
 * Adapts the program data saved with a program configuration to be used with another
 * program configuration (e.g. renewing a program into the next program year or fully
 * updating a program using the current active configuration of its program year),
 * using the adaptation defined by the target configuration.
 */
@Injectable()
export class EducationProgramDataAdaptationService {
  /**
   * Compiled adaptations of the latest known version of each configuration.
   */
  private readonly adaptations = new Map<
    number,
    CompiledProgramDataAdaptation
  >();

  /**
   * Adapts the program data to the target configuration.
   * All the expressions are evaluated against the original program data and
   * their results are merged over it. Properties set to null, or whose expression
   * results in undefined, are removed. An expression resulting in null sets the
   * property to null.
   * @param configuration target configuration defining the adaptation.
   * @param programData program data saved with a different configuration.
   * @returns adapted program data, or the same program data when the
   * configuration adaptation is empty.
   */
  async adaptProgramData(
    configuration: ProgramDataAdaptationConfiguration,
    programData: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    if (!Object.keys(configuration.programDataAdaptation).length) {
      return programData;
    }
    const adaptation = this.getCompiledAdaptation(configuration);
    // All the expressions are evaluated against the original program data, hence they
    // are independent of each other. The evaluation is CPU bound, so no performance is
    // gained by awaiting them together; it only avoids awaiting inside a loop.
    const results = await Promise.all(
      adaptation.properties.map(({ property, expression }) =>
        this.evaluateExpression(
          property,
          expression,
          programData,
          configuration.configurationId,
        ),
      ),
    );
    const adaptedProgramData = { ...programData };
    adaptation.properties.forEach(({ property }, index) => {
      const result = results[index];
      if (result === undefined) {
        delete adaptedProgramData[property];
      } else if (result !== null && typeof result === "object") {
        // JSONata creates objects without prototype (Object.create(null)) and arrays
        // with additional internal properties (e.g. sequence). The program data is
        // persisted as JSON, hence normalize the result to plain JSON values.
        adaptedProgramData[property] = JSON.parse(JSON.stringify(result));
      } else {
        adaptedProgramData[property] = result;
      }
    });
    return adaptedProgramData;
  }

  /**
   * Evaluates the adaptation expression of a program data property.
   * @param property program data property being adapted.
   * @param expression compiled expression, or null when the property must be removed.
   * @param programData original program data.
   * @param configurationId ID of the configuration defining the adaptation.
   * @returns the expression result, or undefined when the property must be removed.
   */
  private async evaluateExpression(
    property: string,
    expression: jsonata.Expression | null,
    programData: Record<string, unknown>,
    configurationId: number,
  ): Promise<unknown> {
    if (!expression) {
      return undefined;
    }
    try {
      return await expression.evaluate(programData);
    } catch (error: unknown) {
      throw new Error(
        `There was an error while executing the program data adaptation for the property '${property}' of the program configuration ${configurationId}.`,
        { cause: error },
      );
    }
  }

  /**
   * Gets the compiled adaptation for the configuration, compiling it when not
   * compiled yet or when the configuration was changed since then.
   * @param configuration configuration defining the adaptation.
   * @returns compiled adaptation.
   */
  private getCompiledAdaptation(
    configuration: ProgramDataAdaptationConfiguration,
  ): CompiledProgramDataAdaptation {
    if (!configuration.updatedAt) {
      // Without the version, an adaptation compiled from an outdated configuration could be used.
      throw new Error(
        `The updatedAt of the program configuration ${configuration.configurationId} is required to get its program data adaptation.`,
      );
    }
    const updatedAt = configuration.updatedAt.getTime();
    const cached = this.adaptations.get(configuration.configurationId);
    if (cached?.updatedAt === updatedAt) {
      return cached;
    }
    const properties = Object.entries(configuration.programDataAdaptation).map(
      ([property, expression]) => {
        if (expression === null) {
          return { property, expression: null };
        }
        try {
          return { property, expression: jsonata(expression) };
        } catch (error: unknown) {
          throw new Error(
            `There was an error while compiling the program data adaptation for the property '${property}' of the program configuration ${configuration.configurationId}.`,
            { cause: error },
          );
        }
      },
    );
    const compiled: CompiledProgramDataAdaptation = { updatedAt, properties };
    this.adaptations.set(configuration.configurationId, compiled);
    return compiled;
  }
}
