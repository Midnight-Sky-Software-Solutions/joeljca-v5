import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { getPostsFromWordPress } from "../src/lib/wordpress.ts";

const originalFetch = globalThis.fetch;
const post = {
	slug: "example",
	content: "<p>Example</p>",
	title: "Example",
	date: "2026-12-09",
	excerpt: "<p>Example</p>",
};
const category = {
	ID: 1,
	name: "Engineering",
	slug: "engineering",
	description: "",
	post_count: 1,
	parent: 0,
	meta: { links: { self: "self", help: "help", site: "site" } },
};

function respondWith(categories) {
	globalThis.fetch = async () => Response.json({
		found: 1,
		posts: [{ ...post, categories }],
	});
}

afterEach(() => {
	globalThis.fetch = originalFetch;
});

test("preserves all post categories", async () => {
	const categories = { Engineering: category, Updates: { ...category, name: "Updates" } };
	respondWith(categories);
	const result = await getPostsFromWordPress();
	assert.deepEqual(result.posts[0].categories, categories);
});

test("accepts missing or empty categories and rejects malformed categories", async () => {
	for (const categories of [undefined, {}]) {
		respondWith(categories);
		const result = await getPostsFromWordPress();
		assert.deepEqual(result.posts[0].categories, categories);
	}

	respondWith({ Engineering: { ...category, name: null } });
	await assert.rejects(getPostsFromWordPress(), /invalid categories/);
});
