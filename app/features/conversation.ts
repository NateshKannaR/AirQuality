import { defaultProfile, sourceLabel, type Environment } from '../../lib/domain';
import { recommendations } from '../../lib/advice';

export type Message = {
  role: 'user' | 'assistant';
  text: string;
  mode?: string;
  source?: string;
};

export const prompts = [
  'Can my children play outside today?',
  'When should I open my windows?',
  'Create a low-pollution daily routine.',
  'Should I walk or use public transport today?',
];

export function demoConversation(environment: Environment): Message[] {
  const question = prompts[0];
  return [
    { role: 'user', text: question },
    {
      role: 'assistant',
      text: recommendations(defaultProfile, environment, question).reply,
      mode: 'Rules-based',
      source: sourceLabel(environment),
    },
  ];
}
