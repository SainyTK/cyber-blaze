import { actions, buildMenu } from '@/store';

export function BuildDismiss() {
  if (!buildMenu.value.open) {
    return null;
  }
  return (
    <button
      type="button"
      class="build-dismiss"
      aria-label="CLOSE"
      data-nav="off"
      onClick={() => {
        actions.closeBuildMenu();
      }}
    />
  );
}
