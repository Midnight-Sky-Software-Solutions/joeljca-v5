export interface WordPressPost {
	slug: string;
	content: string;
	title: string;
	date: string;
	excerpt: string;
}

interface WordPressPostsResponse {
	found: number;
	posts: WordPressPost[];
}

const WORDPRESS_API_URL =
	"https://public-api.wordpress.com/rest/v1.1/sites/wp.joelj.ca";

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parsePost(value: unknown): WordPressPost {
	if (!isRecord(value)) {
		throw new Error("WordPress API returned a post in an unexpected format.");
	}

	const { slug, content, title, date, excerpt } = value;
	if (
		typeof slug !== "string" ||
		typeof content !== "string" ||
		typeof title !== "string" ||
		typeof date !== "string" ||
		typeof excerpt !== "string"
	) {
		throw new Error("WordPress API returned a post with missing fields.");
	}

	return {
		slug,
		content,
		title: title.replaceAll("&#8217;", "'"),
		date,
		excerpt,
	};
}

async function fetchPostsResponse(
	page: number,
	perPage: number,
): Promise<WordPressPostsResponse> {
	if (!Number.isInteger(page) || page < 1) {
		throw new RangeError("WordPress page must be a positive integer.");
	}
	if (!Number.isInteger(perPage) || perPage < 1) {
		throw new RangeError("WordPress page size must be a positive integer.");
	}

	const url = new URL(`${WORDPRESS_API_URL}/posts`);
	url.searchParams.set("page", String(page));
	url.searchParams.set("number", String(perPage));

	const response = await fetch(url);
	if (!response.ok) {
		throw new Error(`WordPress API request failed with status ${response.status}.`);
	}

	const data: unknown = await response.json();
	if (
		!isRecord(data) ||
		typeof data.found !== "number" ||
		!Array.isArray(data.posts)
	) {
		throw new Error("WordPress API returned a posts response in an unexpected format.");
	}

	return {
		found: data.found,
		posts: data.posts.map(parsePost),
	};
}

export async function getPostsFromWordPress(page = 1, perPage = 5) {
	const response = await fetchPostsResponse(page, perPage);
	return {
		posts: response.posts,
		totalPages: Math.ceil(response.found / perPage),
	};
}

export async function getAllPostsFromWordPress(): Promise<WordPressPost[]> {
	const perPage = 100;
	const firstPage = await getPostsFromWordPress(1, perPage);
	const posts = [...firstPage.posts];

	for (let page = 2; page <= firstPage.totalPages; page++) {
		const response = await getPostsFromWordPress(page, perPage);
		posts.push(...response.posts);
	}

	return posts;
}
