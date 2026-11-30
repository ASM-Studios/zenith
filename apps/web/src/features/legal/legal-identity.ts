export type LegalIdentity = {
  publisherName?: string;
  publisherStatus?: string;
  publisherAddress?: string;
  director?: string;
  contactEmail?: string;
  hostName?: string;
  hostAddress?: string;
};

function provided(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function legalIdentity(): LegalIdentity {
  const env = import.meta.env;
  return {
    publisherName: provided(env.VITE_LEGAL_PUBLISHER_NAME),
    publisherStatus: provided(env.VITE_LEGAL_PUBLISHER_STATUS),
    publisherAddress: provided(env.VITE_LEGAL_PUBLISHER_ADDRESS),
    director: provided(env.VITE_LEGAL_DIRECTOR),
    contactEmail: provided(env.VITE_LEGAL_CONTACT_EMAIL),
    hostName: provided(env.VITE_LEGAL_HOST_NAME),
    hostAddress: provided(env.VITE_LEGAL_HOST_ADDRESS),
  };
}
