# Coding milestones

The SDD maps the SRS planning phases to the following 14 implementation milestones. Deliver them in order. Current evidence and open gates are in [project status](PROJECT_STATUS.md).

| ID  | Milestone                                      | Scope and traceability                                                    |
| --- | ---------------------------------------------- | ------------------------------------------------------------------------- |
| M01 | Project Initialization & Architecture          | Repository, runtime, CI, environments and protected preview (NFR-08)      |
| M02 | Design System & UI Components                  | Accessible tokens and reusable primitives (FR-01, NFR-01–02)              |
| M03 | Global Layout & Navigation                     | Header, footer, navigation and 404 (FR-02, FR-09–10)                      |
| M04 | Homepage Development                           | Home composition and brand (FR-01, FR-03)                                 |
| M05 | Services Pages                                 | Services listing and five detail pages (FR-04, FR-10)                     |
| M06 | About & Legal Pages                            | Approved company and legal copy (FR-05, FR-08)                            |
| M07 | Sanity CMS Integration                         | Schemas, draft isolation, publishing and cache refresh (FR-17–20)         |
| M08 | Portfolio & Case Studies                       | Published projects and case studies (FR-06)                               |
| M09 | Blog & Articles                                | Article collection and detail views (FR-07)                               |
| M10 | Contact & Quote System                         | Inquiry validation, abuse controls and email delivery (FR-11–16)          |
| M11 | SEO & Analytics                                | Metadata, crawling, structured data and measurement (SEO-01–06, AN-01–02) |
| M12 | Responsive, Animation & Performance Refinement | Responsive layout, motion and performance (NFR-01–05)                     |
| M13 | Testing, Security & Quality Assurance          | Release verification (T-01–06, NFR-06–09)                                 |
| M14 | Production Deployment & Launch                 | Production checks, backup and rollback (SEO-06, NFR-09)                   |

M01 targets a clean frozen install, strict types, production build, CI, protected preview, setup documentation and secret protection. M02 requires explicit owner approval of M01.
