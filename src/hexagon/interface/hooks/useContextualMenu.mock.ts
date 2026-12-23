import type { useContextualMenu } from '@interface/hooks/useContextualMenu';
import { createOverrideableMockHook } from '@testing/utils/createOverrideableMockHook';
import { vi } from 'vitest';

type ContextualMenu = ReturnType<typeof useContextualMenu>;

const defaultMockContextualMenu: ContextualMenu = {
  contextual: '',
  openContextual: vi.fn<ContextualMenu['openContextual']>(),
  closeContextual: vi.fn<ContextualMenu['closeContextual']>(),
  setContextualRef: vi.fn<ContextualMenu['setContextualRef']>(),
  updateDisableClickOutside:
    vi.fn<ContextualMenu['updateDisableClickOutside']>(),
};

export const {
  mock: mockUseContextualMenu,
  override: overrideMockUseContextualMenu,
  reset: resetMockUseContextualMenu,
} = createOverrideableMockHook<[], ContextualMenu>(defaultMockContextualMenu);

export default mockUseContextualMenu;
