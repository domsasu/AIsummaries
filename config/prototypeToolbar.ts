/** Prototype toolbar config — https://github.com/nella-droid/coursera-prototype-toolbar */

import { AI_SUMMARY_ACTIVITY_STATES } from './aiSummaryActivityStates';

export const PROTO_EXPERIMENT_STORAGE_KEY = 'proto-experiment';

export const PROTO_REPLAY_AI_SUMMARY_EVENT = 'proto-replay-ai-summary';

export const PROTO_AI_SUMMARY_STATE_EVENT = 'proto-ai-summary-state';

export type PrototypeExperimentId = 'a' | 'b';

declare global {
  interface Window {
    PrototypeToolbar?: {
      init: (config: Record<string, unknown>) => void;
      getExperiment: () => string | null;
      setExperiment: (id: string) => void;
    };
  }
}

function dispatchReplayAiSummary(): void {
  window.dispatchEvent(new CustomEvent(PROTO_REPLAY_AI_SUMMARY_EVENT));
}

function dispatchAiSummaryState(stateId: string): void {
  window.dispatchEvent(new CustomEvent(PROTO_AI_SUMMARY_STATE_EVENT, { detail: { stateId } }));
}

const aiSummaryStateTriggers = AI_SUMMARY_ACTIVITY_STATES.map((state) => ({
  label: state.label,
  icon: 'auto_awesome' as const,
  onClick: () => dispatchAiSummaryState(state.id),
}));

export function buildPrototypeToolbarConfig(): Record<string, unknown> {
  const experimentBFeatureItems = [
    { text: 'Course progress bar (faster fill)', hl: '#proto-course-progress' },
    { text: 'Up next course card', hl: '#proto-up-next-card' },
    {
      text: 'AI summary (activity states)',
      hl: '#proto-ai-summary',
      children: AI_SUMMARY_ACTIVITY_STATES.map((s) => ({
        text: `${s.label}: “${s.title}”`,
      })),
    },
    { text: 'Replay entrance animation', action: 'replayAiSummary' },
  ];

  return {
    home: { href: '/', label: 'Home' },

    experiments: [
      { id: 'a', label: 'Experiment A' },
      { id: 'b', label: 'Experiment B' },
    ],

    storageKey: PROTO_EXPERIMENT_STORAGE_KEY,
    reloadOnExperimentChange: false,

    features: {
      a: {
        notice: 'Baseline — static AI summary and grey card border.',
        sections: [
          {
            title: 'Home (Experiment A)',
            items: [
              { text: 'Course progress bar', hl: '#proto-course-progress' },
              { text: 'Up next course card', hl: '#proto-up-next-card' },
              {
                text: 'AI summary (static)',
                hl: '#proto-ai-summary',
                children: [
                  { text: 'Grey border, no loading animation' },
                  { text: 'Header: “By continuing, you will learn:”' },
                  { text: 'Full description shown immediately' },
                ],
              },
            ],
          },
        ],
      },
      b: {
        notice: 'Video Preview V2 — activity-based AI summary. Default: Course progress.',
        sections: [
          {
            title: 'Home (Experiment B)',
            items: experimentBFeatureItems,
          },
        ],
      },
    },

    actions: {
      replayAiSummary: () => {
        dispatchReplayAiSummary();
        return true;
      },
      ...Object.fromEntries(
        AI_SUMMARY_ACTIVITY_STATES.map((s) => [
          `setAiSummary_${s.id}`,
          () => {
            dispatchAiSummaryState(s.id);
            return true;
          },
        ])
      ),
    },

    triggers: [
      ...aiSummaryStateTriggers,
      {
        label: 'Replay entrance animation',
        icon: 'replay',
        onClick: dispatchReplayAiSummary,
      },
    ],
  };
}

export function parsePrototypeExperiment(raw: string | null): PrototypeExperimentId {
  return raw === 'b' ? 'b' : 'a';
}
