import { GITHUB_PROFILE_HANDLE } from './cairnData';

interface GitHubRepository {
	id: number;
	name: string;
	full_name: string;
	description: string | null;
	html_url: string;
	homepage: string | null;
	stargazers_count: number;
	language: string | null;
	languages_url: string;
	default_branch: string;
	private: boolean;
}

interface ProjectVersion {
	version: string;
	status: string;
}

export interface Project {
	id: number;
	name: string;
	description: string | null;
	githubUrl: string;
	homepageUrl?: string;
	stars: number;
	languages: string[];
	release?: ProjectVersion;
}

export type ProjectCatalog = { projects: Project[]; unavailable?: boolean };

const versionBranches: Record<string, string> = { 'cairnoss/visnex': 'development' };

function publicFetch(url: string | URL) {
	return fetch(url, { signal: AbortSignal.timeout(5000) });
}

async function getLanguages(repository: GitHubRepository): Promise<string[]> {
	const primary = repository.language ? [repository.language] : [];
	try {
		const response = await publicFetch(repository.languages_url);
		if (response.status === 404) return primary;
		if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}`);
		return [...new Set([...primary, ...Object.keys(await response.json())])];
	} catch (error) {
		console.warn(`Unable to load languages for ${repository.full_name}`, error);
		return primary;
	}
}

async function getVersion(repository: GitHubRepository): Promise<ProjectVersion | undefined> {
	const branch = versionBranches[repository.full_name.toLowerCase()] ?? repository.default_branch;
	const url = `https://raw.githubusercontent.com/${repository.full_name}/${encodeURIComponent(branch)}/version.md`;
	try {
		const response = await publicFetch(url);
		if (response.status === 404) return;
		if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}`);
		const markdown = await response.text();
		const version = markdown.match(/^\*\*Current version\*\* +`([^`\r\n]+)`/m)?.[1];
		const status = markdown.match(/^\*\*Status\*\* +([^\r\n]+)/m)?.[1].trim();
		if (!version || !status) throw new Error('version.md is missing its version or status');
		return { version, status };
	} catch (error) {
		console.warn(`Unable to load project status for ${repository.full_name}@${branch}`, error);
	}
}

export async function loadProjectCatalog(): Promise<ProjectCatalog> {
	const url = new URL(`https://api.github.com/users/${GITHUB_PROFILE_HANDLE}/repos`);
	url.search = 'type=owner&sort=full_name&per_page=100';
	const repositories: GitHubRepository[] = [];
	try {
		for (let page = 1; ; page += 1) {
			url.searchParams.set('page', String(page));
			const response = await publicFetch(url);
			if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}`);
			const batch: GitHubRepository[] = await response.json();
			repositories.push(...batch.filter((repository) => !repository.private));
			if (!response.headers.get('link')?.includes('rel="next"')) break;
		}
	} catch (error) {
		console.warn('Unable to load public GitHub repositories', error);
		return { projects: [], unavailable: true };
	}

	const projects = await Promise.all(repositories.map(async (repository): Promise<Project> => {
		const [languages, release] = await Promise.all([getLanguages(repository), getVersion(repository)]);
		const homepage = repository.homepage?.trim();
		return {
			id: repository.id,
			name: repository.name,
			description: repository.description,
			githubUrl: repository.html_url,
			homepageUrl: homepage && /^https?:\/\//i.test(homepage) ? homepage : undefined,
			stars: repository.stargazers_count,
			languages,
			release,
		};
	}));
	return { projects };
}
