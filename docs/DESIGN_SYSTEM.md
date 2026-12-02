# M02 design system

The unlisted design review page at `/design-system` exercises the approved logo, heading and body faces, layout and controls. Its typography specimen lets reviewers edit sample text, switch surfaces and reset the example. Sample text stays in local component state for the current page visit.

## Tokens

`src/app/tokens.css` is the source for the semantic CSS properties and Tailwind 4 theme mappings. Use roles such as `bg-surface`, `text-foreground`, `text-muted-foreground` and `bg-primary` in components. The original PNG lives in `public/brand/`. The root layout loads Space Grotesk and Inter through next/font.

| Role                  | Value             | Example contrast                     |
| --------------------- | ----------------- | ------------------------------------ |
| Primary action        | #790BC4           | White on primary 7.90:1              |
| Deep purple           | #350064           | White on deep purple 15.73:1         |
| Gold accent           | #D49B14           | Gold on white 2.47:1; decorative use |
| Midnight              | #13051F           | White on midnight 19.64:1            |
| White / surface       | #FFFFFF / #F7F3FC | Text on surface 17.25:1              |
| Text                  | #111111           | Text on white 18.88:1                |
| Muted text            | #564D61           | Muted text on surface 7.29:1         |
| Control border        | #796B83           | Border against surface 4.52:1        |
| Error text and border | #A32639           | Error on white 7.26:1                |

The neutral border, muted text and error color are proposed functional roles for D-03 review. The display and section heading scales use rem-based fluid sizing. The container caps content at 80rem and applies responsive gutters. Controls have a minimum height of 2.75rem. The keyboard focus indicator has a purple outline, white surround and a system focus color in forced-colors mode. The disclosure indicator transitions only when the user permits motion.

## Components

| Export                        | Use                                                                                                                                                                                                                                                                        |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                      | Native button, primary or outline. Defaults to `type="button"`. Supply an explicit submit/reset type for form actions.                                                                                                                                                     |
| `Input`, `Textarea`, `Select` | Native single-line, multiline and single-select controls. Pass normal React props including ref, name, required, disabled and aria attributes. Associate a visible label by nesting or using htmlFor/id. Pair invalid fields with visible error text and aria-describedby. |
| `Accordion`                   | A native details/summary disclosure with a required title, keyboard operation and optional grouping via the details name attribute. Keep the summary label free of secondary interactive controls.                                                                         |
| `Card`                        | A visual group on a light surface. Supply headings and landmarks appropriate to the surrounding page.                                                                                                                                                                      |
| `Container`                   | Centers a responsive content column with consistent gutters.                                                                                                                                                                                                               |
| `SectionHeading`              | Defaults to h2. Choose h1 or h3 with the as prop to preserve the page hierarchy.                                                                                                                                                                                           |

UI primitives live under `src/components/ui`, and layout primitives under `src/components/shared`. They accept native element props and local class overrides. Only the editable specimen needs its own client boundary.

## Homepage and service page art direction and motion

The homepage pairs a midnight background and large Space Grotesk headings with original purple-glass and studio-material illustrations. Both WebP files live in `public/home`. They serve as editorial artwork. The approved logo remains the agency identifier. Use this visual direction as the reference for later page milestones.

Service pages use the same hero entrance and fine-pointer response. Each service has a distinct purple-and-gold still life. Directory images scale on hover or keyboard focus when motion is enabled. Deliverables, process steps and FAQs use the same arrival treatment as the homepage.

Use motion to show a change or draw attention to an action. The homepage uses a finite hero entrance, one-time section arrivals and short hover or focus transitions. Pointer movement affects only decorative artwork on fine pointers. Text is visible in the server HTML throughout. Reduced motion disables the effects and clears pointer offsets when the preference changes. Keep mobile controls usable without hover.

About and legal pages use the shared editorial hero and original WebP artwork in `public/company`. Legal motion is confined to decorative header artwork and the heading entrance. Document paragraphs and effective dates use a stable reading column.

## Review

Run `pnpm test` for color-pair regression checks and `pnpm build` followed by `pnpm test:e2e` for keyboard, focus, reflow, reduced-motion and axe checks against the production build. Verify the logo, typography and proposed semantic roles with the owner. Broader manual screen-reader acceptance remains part of the project's accessibility review.
