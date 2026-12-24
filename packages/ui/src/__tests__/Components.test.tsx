import { CLERK_MODAL_STATE } from '@clerk/shared/internal/clerk-js/constants';
import { appendModalState } from '@clerk/shared/internal/clerk-js/queryStateParams';
import type { ModuleManager } from '@clerk/shared/moduleManager';
import type { Clerk, UserButtonProps, UserProfileModalProps } from '@clerk/shared/types';
import { act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { mountComponentRenderer } from '../Components';

const { userProfileModal } = vi.hoisted(() => ({ userProfileModal: vi.fn((_props: object) => null) }));

vi.mock('../lazyModules/components', async importOriginal => ({
  ...(await importOriginal<typeof import('../lazyModules/components')>()),
  UserProfileModal: userProfileModal,
}));

vi.mock('../lazyModules/drawers', () => ({
  MountedCheckoutDrawer: () => null,
  MountedPlanDetailDrawer: () => null,
  MountedSubscriptionDetailDrawer: () => null,
}));

vi.mock('../lazyModules/providers', async importOriginal => ({
  ...(await importOriginal<typeof import('../lazyModules/providers')>()),
  LazyProviders: (props: React.PropsWithChildren) => props.children,
  LazyModalRenderer: (props: React.PropsWithChildren) => props.children,
  LazyComponentRenderer: () => null,
}));

const customPages = [{ label: 'Custom Page', url: 'custom' }];
const additionalOAuthScopes = { github: ['repo'] };
const userProfileProps = { customPages, additionalOAuthScopes } as UserButtonProps['userProfileProps'];

const lastModalProps = () => userProfileModal.mock.lastCall?.[0];

const renderControls = () => {
  const clerk = { addListener: () => () => {}, __internal_lastEmittedResources: undefined } as unknown as Clerk;
  return mountComponentRenderer(
    () => clerk,
    () => null,
    {},
    {} as ModuleManager,
  ).ensureMounted();
};

const mountUserButton = (
  controls: Awaited<ReturnType<typeof renderControls>>,
  props: UserButtonProps = { userProfileProps },
) => {
  const node = document.createElement('div');
  act(() => controls.mountComponent({ name: 'UserButton', appearanceKey: 'userButton', node, props }));
};

describe('Components', () => {
  beforeEach(() => {
    userProfileModal.mockClear();
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    document.getElementById('clerk-components')?.remove();
    window.history.replaceState(null, '', '/');
  });

  describe('when the user profile modal is restored from the URL', () => {
    beforeEach(() => {
      const url = appendModalState({ url: window.location.href, componentName: 'UserProfile' });
      expect(url).toContain(CLERK_MODAL_STATE);
      window.history.replaceState(null, '', url);
    });

    it('uses the userProfileProps of the mounted UserButton', async () => {
      const controls = await renderControls();
      mountUserButton(controls);

      expect(lastModalProps()).toEqual({ customPages, additionalOAuthScopes });
    });

    it('opens without props when no UserButton is mounted', async () => {
      await renderControls();

      expect(lastModalProps()).toEqual({});
    });

    it('uses the props of a later openUserProfile call', async () => {
      const controls = await renderControls();
      mountUserButton(controls);
      const props = { apiKeysProps: { hide: true } } as UserProfileModalProps;
      act(() => controls.openModal('userProfile', props));

      expect(lastModalProps()).toEqual(props);
    });
  });

  it('does not open the user profile modal when the URL has no modal state', async () => {
    const controls = await renderControls();
    mountUserButton(controls);

    expect(userProfileModal).not.toHaveBeenCalled();
  });
});
