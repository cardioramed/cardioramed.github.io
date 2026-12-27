# Global University Intelligence foundation

## Current deployment boundary

The site is hosted as static GitHub Pages HTML. Firebase Authentication and Cloud Firestore are already configured for the same Firebase project; the current site has no application router, backend API for university administration, or administrator-role provisioning flow. This feature uses a standalone `/universities/` application and additive Firestore paths. It does not alter the AI Worker, payment verification, account entitlements, authentication setup, or existing learning engines.

The launch directory includes Egypt and Ain Shams University as the initial pilot. The university is explicitly `under-development`; its profile has no verified academic years, courses, subjects, or curriculum. Other listed countries are expansion options, not active integrations. The static records are display fallbacks only. New or edited records can be read from Firestore without changing the front-end source.

## Firestore collections

| Path | Purpose | Access |
|---|---|---|
| `countries/{countryId}` | Public directory metadata: stable ISO alpha-2 ID, name, region, flag, supported state, display order | Public read; trusted university admins write |
| `universities/{universityId}` | Public profile and integration status, with a `countryId` reference and, when available, an `activationCourseId` | Public read; trusted university admins write |
| `universities/{universityId}/academicRecords/{recordId}` | Faculties, programs, years, semesters, courses, modules, topics, and learning objectives | Admin read/write; students read only published, rights-approved records while they have active membership and the integration is available |
| `universities/{universityId}/contentSources/{sourceId}` | Rights metadata only; never source-file bytes | Trusted university admins only |
| `universities/{universityId}/universitySettings/{settingId}` | Private per-university integration settings | Trusted university admins only |
| `users/{uid}/universityMemberships/{universityId}` | University-specific enrollment/authorization state | Owner/admin read; admins write |
| `users/{uid}/universityProgress/{universityId}` | User-owned progress scoped to one university | Owner read/write only with active membership |

Every academic record has a document ID plus `id`, `countryId`, `universityId`, `entityType`, `parentId`, and `parentType`. Parent types follow the required hierarchy: `university → faculty → academic_program → academic_year → semester → course → module → topic → learning_objective`. Record IDs are unique within a university. No curriculum or progress is shared across tenants.

Content-source records include `sourceName`, `sourceType`, `sourceOwner`, `licenseType`, `permissionStatus`, `permittedUsage`, `expirationDate`/`expiresAt`, `attributionRequirements`, and independent `permissions.read`, `permissions.aiProcessing`, and `permissions.redistribution` booleans. Each published academic record references one rights record (`contentSourceId`), which must cover all included content. Using a single live rights record lets Firestore revoke student reads immediately when its state changes or its expiry passes. Publishing requires approved rights, read and redistribution permissions, and a live integration. AI processing remains an independent permission; no AI or ingestion workflow is activated in this phase.

## Authorization and operations

Firestore rules require the trusted Firebase custom claim `universityAdmin: true` for all directory and administrative writes. The client cannot grant that claim. The current repository does not contain a trusted claim-provisioning service, so an administrator must be provisioned by a trusted Firebase Admin SDK operator outside this static app before admin operations become available. Users without the claim receive a restricted state; Firestore rules independently deny writes. Membership creation is admin-only and cannot be self-selected by a student.

Directory queries are ordered by `displayOrder` and paged with a bounded Firestore cursor per selected country; the admin directory uses the same bounded cursor approach. The admin university selectors use a case-normalized `searchName` prefix query with cursor pagination, so they do not depend on loading a fixed-size directory. Student academic-record queries require a parent and constrain results to available records with approved read and distribution rights; the rules also check membership, integration state, and the live content-source permission. A university can be marked available only when `activationCourseId` points to a published course whose live rights record permits reading and distribution; the rules re-check those permissions. Composite indexes for country-scoped university listing and academic-record navigation are in `firestore.indexes.json`. Deploy rule changes and indexes through the existing Firebase project’s approved deployment process before relying on live Firestore records. Until then, the app clearly uses only the configured static pilot fallback.

## Rights and safety boundary

Phase 1 stores no textbooks, lecture files, copyrighted course content, or other source files. The admin interface accepts rights metadata only; it has no upload, import, indexing, or AI-processing endpoint. Public accessibility alone does not grant read, processing, or redistribution rights.

## Initial records

- `countries/EG`: Egypt, Africa, configured launch country.
- `universities/ain-shams`: Ain Shams University, Egypt, `under-development`.
- No academic records, memberships, or student progress are seeded.
