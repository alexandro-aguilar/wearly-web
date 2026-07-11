# Authentication and Application Shell Specification

## Authentication

Wearly uses Cognito JWTs and supports login, logout, session refresh, and
role-based access for `ADMIN`, `MANAGER`, and `CASHIER`.

### Login behavior

1. An anonymous user visiting a protected route is sent to `/login` while the
   intended destination is retained.
2. The login screen presents labeled credential fields and one primary sign-in
   action.
3. Invalid client input is shown inline. An authentication failure uses a safe,
   generic message and does not reveal which credential was incorrect.
4. While sign-in is pending, duplicate submission is prevented.
5. On success, the user returns to the retained safe internal destination, or
   to the default authenticated route when no destination exists.
6. An already authenticated user visiting `/login` is redirected to the
   default authenticated route.

### Session behavior

- Protected content must not render until session resolution finishes.
- A valid refresh must preserve the current task without a visible redirect.
- If refresh cannot restore the session, session and temporary sensitive state
  are cleared and the user is returned to login.
- Logout clears local session state and checkout/cart state, then returns to
  login. Whether Cognito global sign-out is required is Open.
- Tokens must not be logged or exposed in user-facing errors. Token persistence
  and refresh mechanics require security confirmation.

## Authorization

- Route and action visibility is derived from the authenticated role.
- Unauthorized direct navigation renders the agreed forbidden experience or
  redirects safely; it never briefly exposes protected content.
- Manual inventory adjustment is available only to `MANAGER` and `ADMIN`.
- Manual cart discount is available only to a manager-capable role; whether
  `ADMIN` is included must be confirmed, though the default assumption is yes.
- Create/edit permissions for catalog and promotions are Open.
- Backend authorization remains mandatory for every privileged mutation.

## Application shell

The authenticated shell contains a header, navigation, and main landmark.
Navigation contains Dashboard, Catalog, Inventory, Sales, Promotions,
Customers, Reports, and Settings, subject to role permissions.

- The current section is visibly and programmatically indicated.
- The header exposes store context, session/account actions, and the navigation
  toggle when navigation is collapsible.
- Selected store is client state and remains available while navigating.
- Desktop and iPad landscape show a sidebar that can collapse without hiding
  the active page identity.
- iPad portrait uses an accessible overlay navigation panel.
- The main region receives focus or has a skip-link target after navigation.

## Acceptance criteria

- Anonymous users cannot view any protected route.
- Successful authentication honors a safe retained destination.
- Expired sessions recover silently when refresh succeeds and return to login
  when it fails.
- Logout removes access to protected cached data and checkout state.
- Each role sees only its permitted navigation and actions.
- Shell navigation works by touch and keyboard at all target layouts.

