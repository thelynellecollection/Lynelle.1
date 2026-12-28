# Security Specification — The Lynelle Collection (S.S. Whitmins Company)

## 1. Data Invariants
1. **Default-Deny Catch-All**: Every unmatched path is denied read and write.
2. **Owner/Admin Gate**: Only verified users (`email_verified == true`) whose email matches `godsgreatness2021@gmail.com` or whose UID exists in `/admins/{uid}` have owner/admin permissions.
3. **Owner-Only Business Data**: `/ledgerEntries/{entryId}`, `/businessConfig/{docId}`, and `/commsLog/{logId}` contain financial, tax, legal, and communications records and are strictly readable and writable ONLY by verified admins.
4. **Public Read / Owner Write Storefront CMS & Catalog**: `/siteContent/{docId}` and `/storeProducts/{productId}` are publicly readable for storefront visitors, while create/update/delete require `isAdmin()` and strict schema validation (blocking `javascript:` or `data:` URLs).
5. **Customer Linked Apps Subcollection Master Gate**: `/users/{userId}/linkedApps/{appId}` verifies parent `/users/{userId}` exists, restricts reads/writes to `request.auth.uid == userId || isAdmin()`, and enforces strict field allowlists and `ownerId == userId`.
6. **Temporal Integrity & Immutability**: All `createdAt` values must equal `request.time` on creation and remain unchanged on updates; `updatedAt` must equal `request.time` on mutations.
7. **Bounded Arrays**: Arrays inside `/businessConfig/{docId}` (`completedStepIds`, `dailyTasks`, `completedTaskIds`) are capped at `<= 20` entries with first-element type checks.
8. **Hiring & Candidate PII Isolation**: `/jobPostings/{jobId}` is publicly readable with admin-only writes; `/jobApplications/{appId}` PII (phone, email, AI interview transcripts) is readable ONLY by the owning verified applicant or verified admin, and only admins may update stage, owner notes, or hire tier.
9. **Store Paperwork & Filing Cabinet Isolation**: `/storeDocuments/{docId}` containing legal, IRS/MO tax, payroll, and banking files is admin-only unless explicitly flagged `sharedWithStaff == true` (for SOPs/Training handouts readable by active employees).
10. **Store Telephone Voicemail Isolation**: `/voicemails/{vmId}` caller transcripts, audio URLs, and phone/email metadata are readable and writable strictly by the verified caller (create-only) or verified admin.

## 2. Dirty Dozen Payloads (Must Return PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: User with `email == 'godsgreatness2021@gmail.com'` and `email_verified: false` attempts to write `/siteContent/main`.
2. **Customer Bookkeeping Read**: Authenticated customer reads `/ledgerEntries/entry-1` or lists `/ledgerEntries`.
3. **Customer Legal Config Read**: Authenticated customer reads `/businessConfig/main`.
4. **Customer Phone/SMS Log Read**: Authenticated customer lists `/commsLog`.
5. **Customer CMS Tampering**: Authenticated customer updates `/siteContent/main` hero headline.
6. **Customer Store Catalog Tampering**: Authenticated customer creates `/storeProducts/fake-item` with `basePrice: 1`.
7. **Shadow Field Injection on Ledger**: Admin writes `/ledgerEntries/l1` with extra ghost field `isAudited: true`.
8. **XSS Video URL Injection**: Admin writes `/siteContent/main` with `greetingVideoUrl: "javascript:alert(1)"`.
9. **Cross-User Linked App Read/Write**: Customer A reads or creates `/users/userB/linkedApps/facebook`.
10. **Orphaned Linked App Creation**: Authenticated user creates `/users/nonExistentUid/linkedApps/youtube` without a parent `/users/{uid}` document.
11. **Array Exhaustion on BusinessConfig**: Admin submits `dailyTasks` array with 25 entries (`> 20` cap).
12. **Client-Forged Timestamp**: Admin writes `/commsLog/c1` with `createdAt` backdated instead of `serverTimestamp()`.
13. **Cross-Applicant PII Read / Self-Hire Escalation**: Candidate B attempts to list `/jobApplications` or update their application `stage` to `'hired'`.
14. **Employee Tax/Legal File Exfiltration**: Active employee attempts to read `/storeDocuments/doc-mo-tax-2643` where `sharedWithStaff == false`.
15. **Anonymous/Cross-User Voicemail Snooping**: Customer A attempts to list `/voicemails` belonging to other callers.

