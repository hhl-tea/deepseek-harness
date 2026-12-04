/**
 * Host half of the DSH features bundle.
 *
 * The overview is a Client concern: the left-sidebar row and the dashboard page
 * both render in the browser from a catalog compiled into the client bundle, so
 * no Host service is needed. This entry keeps the bundle loadable as a normal
 * plugin row.
 */
export function apply() {}
