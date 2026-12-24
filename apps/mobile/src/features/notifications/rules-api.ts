import { parseRule, parseRules, type NotificationRuleInput } from '@zenith/core';
import type { ApiClient } from '../../api/client.ts';

const rulesPath = '/api/me/notification-rules';

const pathOf = (id: string) => `${rulesPath}/${encodeURIComponent(id)}`;

export function createRulesApi(api: ApiClient) {
  return {
    list: () => api.get(rulesPath, parseRules),
    save: (id: string | null, input: NotificationRuleInput) =>
      id === null ? api.post(rulesPath, input, parseRule) : api.put(pathOf(id), input, parseRule),
    remove: (id: string) => api.delete(pathOf(id)),
  };
}
