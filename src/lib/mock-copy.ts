import type { MockItem, MockUser, ThingKey } from "@/constant/mock-items";

/**
 * Resolves keyed demo data (constant/mock-items.ts) into display strings with
 * a `marketplace` translator: `useTranslations("marketplace")` in Client
 * Components, `await getTranslations("marketplace")` in Server Components.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- accepts both next-intl translator flavours
type MarketplaceT = (key: any) => string;

export const personName = (t: MarketplaceT, user: MockUser) => t(`people.${user.key}`);
export const personArea = (t: MarketplaceT, user: MockUser) => t(`areas.${user.key}`);
export const itemTitle = (t: MarketplaceT, item: Pick<MockItem, "id">) => t(`items.${item.id}.title`);
export const itemWants = (t: MarketplaceT, item: Pick<MockItem, "id">) => t(`items.${item.id}.wants`);
export const thingName = (t: MarketplaceT, thing: ThingKey) => t(`things.${thing}`);

/** `heroRing` / `longChain` → the `{ user: { id, name }, gives: { title, image } }` nodes ChainRing takes. */
export function resolveChain(t: MarketplaceT, chain: readonly { user: MockUser; gives: { thing: ThingKey; image: string } }[]) {
  return chain.map((n) => ({
    user: { id: n.user.id, name: personName(t, n.user) },
    gives: { title: thingName(t, n.gives.thing), image: n.gives.image },
  }));
}
