# TypeORM JOIN Methods: Detailed Comparison with Examples

## The Database Schema (Simplified)

```
institutions table:
  id | name             | operating_name
  1  | University XYZ   | UXY

institution_restrictions table:
  id | institution_id | restriction_id | is_active
  101| 1              | 50             | true
  102| 1              | 51             | false

restrictions table:
  id | restriction_code | description
  50 | SUS              | Student Under Suspension
  51 | LSC              | Lifetime Status Code
```

## Scenario: Get institutions with their active restrictions

---

## Approach 1: `innerJoin()` (Without Select)

### Code:
```typescript
const institutions = await entityManager
  .createQueryBuilder(Institution, "institution")
  .innerJoin(
    "institution.restrictions",
    "restriction",
    "restriction.isActive = true"
  )
  .getMany();

// Later, trying to access:
institutions[0].restrictions.map(r => r.restrictionCode);  // ❌ ERROR!
```

### SQL Generated:
```sql
SELECT 
  "institution"."id",
  "institution"."name",
  "institution"."operating_name"
FROM "institutions" "institution"
INNER JOIN "institution_restrictions" "restriction" 
  ON "restriction"."institution_id" = "institution"."id"
  AND "restriction"."is_active" = true;
```

### Result Object:
```javascript
{
  id: 1,
  name: "University XYZ",
  operating_name: "UXY",
  // restrictions: undefined  ❌ NOT POPULATED!
}
```

### What Happens:
- ✅ SQL filters correctly (only shows institutions WITH active restrictions)
- ❌ The `restrictions` relation is NOT attached to the entity
- ❌ Trying to access `institution.restrictions` returns `undefined`
- ❌ Calling `.map()` throws: `Cannot read properties of undefined (reading 'map')`

**Use case:** When you only need to filter, don't need the relation data later.

---

## Approach 2: `innerJoin()` + `addSelect()` (Partial Select)

### Code:
```typescript
const institutions = await entityManager
  .createQueryBuilder(Institution, "institution")
  .innerJoin(
    "institution.restrictions",
    "institutionRestriction",
    "institutionRestriction.isActive = true"
  )
  .addSelect(["institutionRestriction.id", "institutionRestriction.restrictionCode"])
  .getMany();

// Later, trying to access:
institutions[0].restrictions.map(r => r.restrictionCode);  // ❌ STILL ERROR!
```

### SQL Generated:
```sql
SELECT 
  "institution"."id",
  "institution"."name",
  "institution"."operating_name",
  "institutionRestriction"."id",
  "institutionRestriction"."restriction_code"
FROM "institutions" "institution"
INNER JOIN "institution_restrictions" "institutionRestriction" 
  ON "institutionRestriction"."institution_id" = "institution"."id"
  AND "institutionRestriction"."is_active" = true;
```

### Result Object:
```javascript
{
  id: 1,
  name: "University XYZ",
  operating_name: "UXY",
  // restrictions: undefined  ❌ STILL NOT POPULATED!
  // The selected columns exist in the raw result, but not on the entity
}
```

### What Happens:
- ✅ SQL filters correctly
- ✅ Selected columns are in the raw query result
- ❌ The relation is STILL NOT hydrated into the entity
- ❌ Trying to access `institution.restrictions` returns `undefined`
- ❌ This is what was causing the error in the original code!

**Use case:** When you need raw column values but don't need them as an entity relation.

---

## Approach 3: `leftJoinAndSelect()` (Correct Solution)

### Code:
```typescript
const institutions = await entityManager
  .createQueryBuilder(Institution, "institution")
  .leftJoinAndSelect(
    "institution.restrictions",
    "institutionRestriction",
    "institutionRestriction.isActive = true"
  )
  .getMany();

// Later, this WORKS:
institutions[0].restrictions.map(r => r.restrictionCode);  // ✅ SUCCESS!
```

### SQL Generated:
```sql
SELECT 
  "institution"."id",
  "institution"."name",
  "institution"."operating_name",
  "institutionRestriction"."id",
  "institutionRestriction"."is_active",
  "institutionRestriction"."institution_id",
  "institutionRestriction"."restriction_id"
FROM "institutions" "institution"
LEFT JOIN "institution_restrictions" "institutionRestriction" 
  ON "institutionRestriction"."institution_id" = "institution"."id"
  AND "institutionRestriction"."is_active" = true;
```

### Result Object:
```javascript
{
  id: 1,
  name: "University XYZ",
  operating_name: "UXY",
  restrictions: [                    // ✅ NOW POPULATED!
    {
      id: 101,
      is_active: true,
      institution_id: 1,
      restriction_id: 50
    }
  ]
}
```

### What Happens:
- ✅ SQL filters correctly (active restrictions only)
- ✅ The relation IS hydrated into the entity
- ✅ `institution.restrictions` is an array you can iterate
- ✅ Calling `.map()` works perfectly!

**Use case:** When you need to access the relation data as an entity property.

---

## Approach 4: `leftJoinAndSelect()` with Nested Relations (SIMS Solution)

### Code:
```typescript
const institutions = await entityManager
  .createQueryBuilder(Institution, "institution")
  .leftJoinAndSelect(
    "institution.restrictions",
    "institutionRestriction",
    "institutionRestriction.isActive = true"
  )
  .leftJoinAndSelect(
    "institutionRestriction.restriction",  // Load the nested relation!
    "restriction"
  )
  .getMany();

// Now you can access the full nested structure:
institutions[0].restrictions.map(ir => ir.restriction.restrictionCode);  // ✅ WORKS!
```

**This is what SIMS uses because:**
- We want to include institutions even if they have no active restrictions
- The filter condition `isActive = true` is in the join itself, not in a WHERE clause
- If an institution has no active restrictions, `restrictions` array will be empty, but the institution is still included

### SQL Generated:
```sql
SELECT 
  "institution"."id",
  "institution"."name",
  "institution"."operating_name",
  "institutionRestriction"."id",
  "institutionRestriction"."is_active",
  "restriction"."id",
  "restriction"."restriction_code",
  "restriction"."description"
FROM "institutions" "institution"
LEFT JOIN "institution_restrictions" "institutionRestriction" 
  ON "institutionRestriction"."institution_id" = "institution"."id"
  AND "institutionRestriction"."is_active" = true
LEFT JOIN "restrictions" "restriction"
  ON "restriction"."id" = "institutionRestriction"."restriction_id";
```

### Result Object:
```javascript
{
  id: 1,
  name: "University XYZ",
  operating_name: "UXY",
  restrictions: [
    {
      id: 101,
      is_active: true,
      institution_id: 1,
      restriction_id: 50,
      restriction: {                // ✅ NESTED RELATION!
        id: 50,
        restriction_code: "SUS",
        description: "Student Under Suspension"
      }
    }
  ]
}
```

### What Happens:
- ✅ Both the parent and nested relations are hydrated
- ✅ Full object graph is available
- ✅ You can access `ir.restriction.restrictionCode` for each restriction
- ✅ This is exactly what we needed for the SIMS code!

---

## Approach 5: `innerJoinAndSelect()` (Exclude non-matching records)

### Code:
```typescript
const institutions = await entityManager
  .createQueryBuilder(Institution, "institution")
  .innerJoinAndSelect(
    "institution.restrictions",
    "institutionRestriction",
    "institutionRestriction.isActive = true"
  )
  .innerJoinAndSelect(
    "institutionRestriction.restriction",
    "restriction"
  )
  .getMany();

// Same result object as Approach 4, but...
institutions[0].restrictions.map(ir => ir.restriction.restrictionCode);  // ✅ WORKS!
```

### Key Difference from Approach 4:
```typescript
// Approach 4: LEFT JOIN - Includes institutions with NO active restrictions
.leftJoinAndSelect("institution.restrictions", "institutionRestriction", ...)
// Result: Institution is in results with restrictions: []

// Approach 5: INNER JOIN - EXCLUDES institutions with NO active restrictions  
.innerJoinAndSelect("institution.restrictions", "institutionRestriction", ...)
// Result: Institution is NOT in results at all if no active restrictions exist
```

**When to use:**
- Approach 4 (LEFT): You want all institutions, regardless of restrictions. ✅ SIMS uses this.
- Approach 5 (INNER): You ONLY want institutions that have active restrictions. Exclude all others.

---

## Comparison Table

| Feature | `innerJoin()` | `innerJoin()` + `addSelect()` | `leftJoinAndSelect()` | `innerJoinAndSelect()` | `leftJoin()` |
|---------|--------------|-------------------------------|----------------------|----------------------|-------------|
| **Filters results** | ✅ Yes (INNER) | ✅ Yes (INNER) | ✅ Yes (LEFT) | ✅ Yes (INNER) | ✅ Yes (LEFT) |
| **Hydrates relation** | ❌ No | ❌ No | ✅ Yes | ✅ Yes | ❌ No |
| **Can access as array** | ❌ No | ❌ No | ✅ Yes | ✅ Yes | ❌ No |
| **Includes records with NO match** | ❌ No | ❌ No | ✅ Yes | ❌ No | ✅ Yes |
| **SQL rows** | Minimal | Partial | Full | Full | Minimal |
| **Best for** | Filter only | Conditional selects | Access relation + include non-match | Access relation + exclude non-match | Filter only (LEFT variant) |

---

## Real SIMS Example

### The Problem Code (What Was Failing):
```typescript
// This was the ORIGINAL code that failed
const applications = await this.getPendingAcceptAssessmentBaseQuery()
  .addSelect(["restriction.id", "restriction.restrictionCode"])
  .innerJoin("institution.restrictions", "institutionRestriction")
  .innerJoin("institutionRestriction.restriction", "restriction")
  .andWhere("application.isArchived = false")
  .getMany();

// Later in the code:
applicationsPendingAcceptAssessment.map((application) => [
  application.id,
  application.currentAssessment.offering.institutionLocation.institution
    .restrictions  // ❌ UNDEFINED - innerJoin doesn't populate!
    .map((institutionRestriction) =>
      institutionRestriction.restriction.restrictionCode
    ),
])
```

**Error:**
```
TypeError: Cannot read properties of undefined (reading 'map')
```

### The Fixed Code:
```typescript
// FIXED: Use leftJoinAndSelect to populate the relations
const applications = await this.getPendingAcceptAssessmentBaseQuery()
  .leftJoinAndSelect(
    "institution.restrictions",
    "institutionRestriction",
    "institutionRestriction.isActive = true",
  )
  .leftJoinAndSelect("institutionRestriction.restriction", "restriction")
  .andWhere("application.isArchived = false")
  .getMany();

// Now this WORKS:
applicationsPendingAcceptAssessment.map((application) => [
  application.id,
  application.currentAssessment.offering.institutionLocation.institution
    .restrictions  // ✅ NOW POPULATED!
    .map((institutionRestriction) =>
      institutionRestriction.restriction.restrictionCode
    ),
])
```

---

## Why We Used LEFT JOIN (Not INNER JOIN)

```typescript
// ❌ BAD: innerJoinAndSelect - would exclude applications from 
//        institutions with no active restrictions
.innerJoinAndSelect(
  "institution.restrictions",
  "institutionRestriction",
  "institutionRestriction.isActive = true"
)

// ✅ GOOD: leftJoinAndSelect - includes all applications,
//          even if institution has no active restrictions
.leftJoinAndSelect(
  "institution.restrictions",
  "institutionRestriction",
  "institutionRestriction.isActive = true"
)
```

**Result with INNER JOIN:**
```javascript
// If institution has no active restrictions
// Application is EXCLUDED from results
```

**Result with LEFT JOIN:**
```javascript
{
  id: 123,
  currentAssessment: {...},
  ...
  institution: {
    ...
    restrictions: []  // Empty array, but application is still included
  }
}
```

---

## Summary

| Join Type | What to Use When |
|-----------|------------------|
| `innerJoin()` | You only need to **filter** results, don't need relation data |
| `leftJoin()` | Same as innerJoin, but want to **include non-matching records** |
| `innerJoinAndSelect()` / `leftJoinAndSelect()` | You need to **access the relation as an entity property** |
| `leftJoinAndSelect()` | You want to include records even if they have no matching relations |

**Key Takeaway:** If your code accesses `entity.relation.something()` or `.map()` on a relation, you MUST use `JoinAndSelect`, not just `join()` or `addSelect()`.
