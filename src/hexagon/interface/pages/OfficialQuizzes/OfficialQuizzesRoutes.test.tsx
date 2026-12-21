import type { OfficialQuizSetupMenuProps } from '@interface/pages/OfficialQuizzes/OfficialQuizSetupMenuV2';
import type { QuizGroup } from '@learncraft-spanish/shared';
import OfficialQuizzesRoutes from '@interface/pages/OfficialQuizzes/OfficialQuizzesRoutes';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMockQuizGroup } from '@testing/factories/quizFactory';
import MockAllProviders from 'mocks/Providers/MockAllProviders';
import { afterEach, describe, expect, it, vi } from 'vitest';

const mockNavigate = vi.fn<(to: string) => void>();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

interface MockUseOfficialQuizzesReturn {
  isLoading: boolean;
  error: Error | null;
  quizGroups: QuizGroup[];
  isLoggedIn: boolean;
  quizSetupMenuProps: OfficialQuizSetupMenuProps;
}

const mockUseOfficialQuizzes = vi.fn();

vi.mock('@application/useCases/useOfficialQuizzes/useOfficialQuizzes', () => ({
  useOfficialQuizzes: () => mockUseOfficialQuizzes(),
}));

const lcspGroup = createMockQuizGroup({
  id: 1,
  name: 'LearnCraft Spanish',
  urlSlug: 'lcsp',
  courseId: 1,
  published: true,
  quizzes: [],
});

function setUseOfficialQuizzes(
  overrides: Partial<MockUseOfficialQuizzesReturn> = {},
): void {
  mockUseOfficialQuizzes.mockReturnValue({
    isLoading: false,
    error: null,
    quizGroups: [lcspGroup],
    isLoggedIn: true,
    quizSetupMenuProps: {
      selectedQuizGroup: lcspGroup,
      setSelectedQuizGroup: vi.fn(),
      quizNumber: 0,
      setUserSelectedQuizNumber: vi.fn(),
      quizOptions: [],
      quizGroups: [lcspGroup],
      startQuiz: vi.fn(),
    },
    ...overrides,
  });
}

function renderRoutes(): ReturnType<typeof render> {
  return render(
    <MockAllProviders>
      <OfficialQuizzesRoutes />
    </MockAllProviders>,
  );
}

describe('component OfficialQuizzesRoutes', () => {
  afterEach(() => {
    vi.clearAllMocks();
    cleanup();
  });

  it('renders the v2 setup menu when the student UI is v2', () => {
    setUseOfficialQuizzes();

    renderRoutes();

    expect(screen.getByText('Choose a quiz')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Begin quiz' }),
    ).toBeInTheDocument();
  });

  it('the back affordance leaves for home', () => {
    setUseOfficialQuizzes();

    renderRoutes();

    fireEvent.click(screen.getByRole('button', { name: /back to home/i }));

    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('shows a login message when the user is not logged in', () => {
    setUseOfficialQuizzes({ isLoggedIn: false });

    renderRoutes();

    expect(
      screen.getByText('You must be logged in to use this app.'),
    ).toBeInTheDocument();
  });

  it('shows a loading message while quizzes are loading', () => {
    setUseOfficialQuizzes({ isLoading: true });

    renderRoutes();

    expect(screen.getByText('Loading Official Quizzes...')).toBeInTheDocument();
  });

  it('shows an error message when loading fails', () => {
    setUseOfficialQuizzes({ error: new Error('boom') });

    renderRoutes();

    expect(
      screen.getByText('Error Loading Official Quizzes'),
    ).toBeInTheDocument();
  });
});
