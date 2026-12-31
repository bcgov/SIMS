<template>
  <v-navigation-drawer app color="default" permanent width="300">
    <v-list
      :items="menuItems"
      density="compact"
      color="primary"
      bg-color="default"
      open-strategy="multiple"
    />
  </v-navigation-drawer>
</template>

<script lang="ts">
import {
  ref,
  onBeforeUnmount,
  defineComponent,
  onMounted,
  watchEffect,
} from "vue";
import { AESTRoutesConst } from "@/constants/routes/RouteConstants";
import {
  ApplicationEditStatus,
  MenuItemModel,
  SupportingUserType,
} from "@/types";
import { ApplicationService } from "@/services/ApplicationService";
import { useFormatters, useApplication, useSnackBar } from "@/composables";
import {
  ApplicationSupportingUsersAPIOutDTO,
  ApplicationVersionAPIOutDTO,
} from "@/services/http/dto";
import useEmitterEvents from "@/composables/useEmitterEvents";
import { DIVIDER_MENU_ITEM } from "@/constants";

/**
 * Applications edit statuses where the assessment history
 * menu item should be displayed.
 */
const ALLOWED_ASSESSMENT_HISTORY_STATUSES = new Set([
  ApplicationEditStatus.Original,
  ApplicationEditStatus.Edited,
  ApplicationEditStatus.ChangedWithApproval,
]);

export default defineComponent({
  props: {
    studentId: {
      type: Number,
      required: true,
    },
    applicationId: {
      type: Number,
      required: true,
    },
    versionApplicationId: {
      type: Number,
      required: false,
      default: undefined,
    },
  },
  setup(props) {
    const { getISODateHourMinuteString } = useFormatters();
    const { mapApplicationEditStatusForMinistryAndInstitution } =
      useApplication();
    const snackBar = useSnackBar();
    const menuItems = ref<MenuItemModel[]>([]);
    // Event emitter for application sidebar refresh.
    const { refreshApplicationSidebarOn, refreshApplicationSidebarOff } =
      useEmitterEvents();

    // Function to load application data and update menu items.
    const loadApplicationData = async () => {
      const overallDetails =
        await ApplicationService.shared.getApplicationOverallDetails(
          props.applicationId,
        );
      menuItems.value = [
        ...createCurrentApplicationMenuItems(overallDetails.currentApplication),
        ...createChangeRequestMenuItems(overallDetails.inProgressChangeRequest),
        ...createVersionsMenuItems(overallDetails.previousVersions),
      ];
    };

    // Re-register the handler when applicationId changes
    watchEffect(async () => {
      await loadApplicationData();
    });

    // Handler that references the current applicationId
    const handleSideBarRefresh = async () => {
      try {
        await loadApplicationData();
      } catch {
        snackBar.error("Unable to refresh the application sidebar.");
      }
    };

    onMounted(async () => {
      refreshApplicationSidebarOn(handleSideBarRefresh);
    });

    onBeforeUnmount(() => {
      refreshApplicationSidebarOff(handleSideBarRefresh);
    });

    /**
     * Get display name for supporting user with truncation.
     * @param supportingUser supporting user information.
     * @param index index for fallback naming.
     */
    const getSupportingUserDisplayName = (
      supportingUser: ApplicationSupportingUsersAPIOutDTO,
      index: number,
    ): string => {
      if (supportingUser.supportingUserType === SupportingUserType.Partner) {
        return supportingUser.supportingUserFullName ?? "Partner";
      }
      return supportingUser.supportingUserFullName ?? `Parent ${index + 1}`;
    };

    /**
     * Get subtitle for supporting user based on who declared the information.
     * @param supportingUser supporting user information.
     */
    const getSupportingUserSubtitle = (
      supportingUser: ApplicationSupportingUsersAPIOutDTO,
    ): string => {
      if (supportingUser.supportingUserType === SupportingUserType.Partner) {
        return supportingUser.isAbleToReport
          ? "Partner declared"
          : "Student declared";
      }

      // For parents, determine if it was student declared or parent declared.
      return supportingUser.isAbleToReport
        ? "Parent declared"
        : "Student declared";
    };

    /**
     * Create one or more menu items for one to two parents or one partner.
     * @param supportingUsers supporting users information.
     */
    const createSupportingUsersMenu = (
      supportingUsers: ApplicationSupportingUsersAPIOutDTO[],
    ): MenuItemModel[] => {
      return (
        supportingUsers.map((supportingUser, index) => {
          const title = getSupportingUserDisplayName(supportingUser, index);
          const subtitle = getSupportingUserSubtitle(supportingUser);
          return {
            title,
            props: {
              prependIcon: "mdi-account-outline",
              slim: true,
              subtitle,
              to: {
                name: AESTRoutesConst.SUPPORTING_USER_DETAILS,
                params: {
                  studentId: props.studentId,
                  supportingUserId: supportingUser.supportingUserId,
                },
              },
            },
          };
        }) ?? []
      );
    };

    /**
     * Create the menu for an application version (change request or past applications).
     * @param applicationVersion application version information.
     */
    const createApplicationVersionMenu = (
      applicationVersion: ApplicationVersionAPIOutDTO,
    ): MenuItemModel => {
      return {
        title: "Application",
        props: {
          subtitle: mapApplicationEditStatusForMinistryAndInstitution(
            applicationVersion.applicationEditStatus,
          ),
          prependIcon: "mdi-school-outline",
          slim: true,
          to: {
            name: AESTRoutesConst.APPLICATION_VERSION_DETAILS,
            params: {
              studentId: props.studentId,
              applicationId: props.applicationId,
              versionApplicationId: applicationVersion.id,
            },
          },
        },
      };
    };

    /**
     * Create the menu for the current application (Active).
     * @param currentVersion application version information.
     */
    const createCurrentApplicationMenuItems = (
      currentVersion: ApplicationVersionAPIOutDTO,
    ): MenuItemModel[] => {
      const supportingUsers = createSupportingUsersMenu(
        currentVersion.supportingUsers,
      );
      return [
        {
          title: "Active",
          props: {
            subtitle: `Submitted on ${getISODateHourMinuteString(
              currentVersion.submittedDate,
            )}`,
            slim: true,
          },
        },
        {
          title: "Application",
          props: {
            subtitle: mapApplicationEditStatusForMinistryAndInstitution(
              currentVersion.applicationEditStatus,
            ),
            prependIcon: "mdi-school-outline",
            slim: true,
            to: {
              name: AESTRoutesConst.APPLICATION_DETAILS,
              params: {
                applicationId: props.applicationId,
                studentId: props.studentId,
              },
            },
          },
        },
        ...supportingUsers,
        {
          title: "Assessments",
          props: {
            prependIcon: "mdi-checkbox-marked-outline",
            slim: true,
            to: {
              name: AESTRoutesConst.ASSESSMENTS_SUMMARY,
              params: {
                applicationId: props.applicationId,
                studentId: props.studentId,
              },
            },
          },
        },
        {
          title: "Restrictions Management",
          props: {
            prependIcon: "mdi-close-circle-outline",
            slim: true,
            to: {
              name: AESTRoutesConst.APPLICATION_RESTRICTIONS_MANAGEMENT,
              params: {
                applicationId: props.applicationId,
                studentId: props.studentId,
              },
            },
          },
        },
        {
          title: "Application Status",
          props: {
            prependIcon: "mdi-information-outline",
            slim: true,
            to: {
              name: AESTRoutesConst.APPLICATION_STATUS_TRACKER,
              params: {
                applicationId: props.applicationId,
                studentId: props.studentId,
              },
            },
          },
        },
      ];
    };

    /**
     * Create the menu for an in-progress change (Pending Change Request).
     * @param inProgressChangeRequest application version information.
     */
    const createChangeRequestMenuItems = (
      inProgressChangeRequest?: ApplicationVersionAPIOutDTO,
    ): MenuItemModel[] => {
      if (!inProgressChangeRequest) {
        return [];
      }
      const applicationMenuItem = createApplicationVersionMenu(
        inProgressChangeRequest,
      );
      const supportingUsersMenuItems = createSupportingUsersMenu(
        inProgressChangeRequest?.supportingUsers,
      );
      const menuItems = [
        DIVIDER_MENU_ITEM,
        {
          title: "Pending Change Request",
          props: {
            subtitle: `Submitted on ${getISODateHourMinuteString(
              inProgressChangeRequest?.submittedDate,
            )}`,
            slim: true,
          },
        },
        applicationMenuItem,
        ...supportingUsersMenuItems,
      ];
      return menuItems;
    };

    /**
     * Create the menu for the past applications (Application History).
     * @param applicationVersion application version information.
     */
    const createVersionsMenuItems = (
      versions: ApplicationVersionAPIOutDTO[],
    ): MenuItemModel[] => {
      if (!versions.length) {
        return [];
      }
      const menuItems: MenuItemModel[] = [
        DIVIDER_MENU_ITEM,
        {
          title: "Application History",
          props: {
            subtitle: "Past submitted applications",
            slim: true,
          },
        },
      ];
      versions.forEach((version) => {
        // Application history children menu.
        // Initialized with the application itself that always will be present.
        const children: MenuItemModel[] = [
          {
            title: "Application",
            props: {
              slim: true,
              prependIcon: "mdi-school-outline",
              subtitle: mapApplicationEditStatusForMinistryAndInstitution(
                version.applicationEditStatus,
              ),
              to: {
                name: AESTRoutesConst.APPLICATION_VERSION_DETAILS,
                params: {
                  studentId: props.studentId,
                  applicationId: props.applicationId,
                  versionApplicationId: version.id,
                },
              },
            },
          },
        ];
        // Conditionally create the assessment menu.
        if (
          ALLOWED_ASSESSMENT_HISTORY_STATUSES.has(version.applicationEditStatus)
        ) {
          children.push({
            title: "Assessments",
            props: {
              slim: true,
              prependIcon: "mdi-checkbox-marked-outline",
              to: {
                name: AESTRoutesConst.ASSESSMENTS_SUMMARY_VERSION,
                params: {
                  studentId: props.studentId,
                  applicationId: props.applicationId,
                  versionApplicationId: version.id,
                },
              },
            },
          });
        }
        // Conditionally create the supporting users.
        const versionSupportingUsersMenuItems = createSupportingUsersMenu(
          version.supportingUsers,
        );
        children.push(...versionSupportingUsersMenuItems);
        // Application history menu.
        menuItems.push({
          title: `${getISODateHourMinuteString(version.submittedDate)}`,
          props: {
            color: null,
          },
          children,
        });
      });
      return menuItems;
    };

    return {
      menuItems,
    };
  },
});
</script>
