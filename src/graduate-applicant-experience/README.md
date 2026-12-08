# Graduate Applicant Experience

The Eleventy previews are available at `/graduate-applicant-experience/`. The layout in `layouts/application-overview.js` joins the application selector to the selected application's overview. Prototype modules live in `modules/`. The existing Slate module inventory remains in `src/modules/`.

## Application Selector (Tabs) in Slate

Use `modules/application-selector.html` as a Static Content part above the selected application's content. Copy the existing Main View selector data source, including the `apps` collection and `program` and `global_pathway` merge fields. The collection uses `guid`, `program`, `college`, `concentration`, `campus`, and `term`.

Expose the current application's GUID as `app_guid` on this part. That merge name exists in the Transactions view and needs to be verified or added to the selector's own query. If Slate returns only other applications, the current application gets a separate card using `program`. If `app_guid` is absent and the active application is in the collection, the optional script uses the status URL's `id` to mark its link current.

Load the existing graduate admissions stylesheet and `assets/mockups.css` and give the new layout's root the `gae` class. Load `assets/slate-application-selector.js` after the part renders, for example with a deferred script in the layout head. Each tab is a link to `/apply/?id=<guid>&r=status`, so Slate loads the authorized record and all application-specific parts for that record. The local mockup switches sample panels in place using `assets/mockups.js`.

Verify the query and active state in the cloned Slate view before publishing. Test a single application, several applications, and an `apps` result that excludes the current application. The prototype's overview container is implemented in Eleventy. The Slate view's layout still needs to place its native parts inside the corresponding content container.
