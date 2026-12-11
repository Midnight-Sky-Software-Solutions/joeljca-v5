interface WordPressAuthor {
	ID: number;
	login: string;
	email: string | false;
	name: string;
	first_name: string;
	last_name: string;
	nice_name: string;
	URL: string;
	avatar_URL: string;
	profile_URL: string;
	site_ID: number;
}

interface WordPressDiscussion {
	comments_open: boolean;
	comment_status: "open" | "closed";
	pings_open: boolean;
	ping_status: "open" | "closed";
	comment_count: number;
}

interface WordPressTerm {
	ID: number;
	name: string;
	slug: string;
	description: string;
	post_count: number;
	parent: number;
	meta: {
		links: {
			self: string;
			help: string;
			site: string;
		};
	};
}

interface WordPressTerms {
	category: Record<string, WordPressTerm>;
	post_tag: Record<string, WordPressTerm>;
	post_format: Record<string, WordPressTerm>;
	mentions: Record<string, unknown>;
}

interface WordPressPostThumbnail {
	ID: number;
	URL: string;
	guid: string;
	mime_type: string;
	width: number;
	height: number;
}

interface WordPressGeoLocation {
	latitude: number;
	longitude: number;
	address?: string;
}

interface WordPressMetaLinks {
	self: string;
	help: string;
	site: string;
	replies?: string;
	likes?: string;
}

export interface WordPressPost {
	ID?: number;
	site_ID?: number;
	author?: WordPressAuthor;
	date: string;
	modified?: string;
	title: string;
	URL?: string;
	short_URL?: string;
	content: string;
	excerpt: string;
	slug: string;
	guid?: string;
	status?: "publish" | "draft" | "pending" | "private" | "trash" | "future";
	sticky?: boolean;
	password?: string;
	has_password?: boolean;
	parent?: false | number | WordPressPost;
	type?: "post" | "page";
	discussion?: WordPressDiscussion;
	likes_enabled?: boolean;
	sharing_enabled?: boolean;
	like_count?: number;
	i_like?: boolean;
	is_reblogged?: boolean;
	is_following?: boolean;
	global_ID?: string;
	featured_image?: string;
	post_thumbnail?: WordPressPostThumbnail | null;
	format?: "standard" | "aside" | "chat" | "gallery" | "link" | "image" | "quote" | "status" | "video" | "audio";
	geo?: false | WordPressGeoLocation;
	menu_order?: number;
	page_template?: string;
	publicize_URLs?: string[];
	terms?: WordPressTerms;
	tags?: Record<string, WordPressTerm>;
	categories?: Record<string, WordPressTerm>;
	attachments?: Record<string, unknown>;
	attachment_count?: number;
	metadata?: unknown[];
	meta?: {
		links: WordPressMetaLinks;
	};
	capabilities?: {
		publish_post: boolean;
		delete_post: boolean;
		edit_post: boolean;
	};
	other_URLs?: Record<string, string>;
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

function isWordPressTerm(value: unknown): value is WordPressTerm {
	if (!isRecord(value) || !isRecord(value.meta) || !isRecord(value.meta.links)) {
		return false;
	}

	return (
		typeof value.ID === "number" &&
		typeof value.name === "string" &&
		typeof value.slug === "string" &&
		typeof value.description === "string" &&
		typeof value.post_count === "number" &&
		typeof value.parent === "number" &&
		typeof value.meta.links.self === "string" &&
		typeof value.meta.links.help === "string" &&
		typeof value.meta.links.site === "string"
	);
}

function isWordPressCategories(value: unknown): value is Record<string, WordPressTerm> {
	return isRecord(value) && Object.values(value).every(isWordPressTerm);
}

function parsePost(value: unknown): WordPressPost {
	if (!isRecord(value)) {
		throw new Error("WordPress API returned a post in an unexpected format.");
	}

	const { slug, content, title, date, excerpt, categories } = value;
	if (
		typeof slug !== "string" ||
		typeof content !== "string" ||
		typeof title !== "string" ||
		typeof date !== "string" ||
		typeof excerpt !== "string"
	) {
		throw new Error("WordPress API returned a post with missing fields.");
	}

	if (categories !== undefined && !isWordPressCategories(categories)) {
		throw new Error("WordPress API returned a post with invalid categories.");
	}

	return {
		slug,
		content,
		title: title.replaceAll("&#8217;", "'"),
		date,
		excerpt,
		categories,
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
