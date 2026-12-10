import { PROJECTS } from './cairnData';

export interface ProjectVersion {
	version: string;
	status: string;
}

export async function loadProjectVersions(): Promise<Record<string, ProjectVersion>> {
	const versions: Record<string, ProjectVersion> = {};
	await Promise.all(PROJECTS.map(async ({ id, versionSource }) => {
		if (!versionSource) return;
		const { repository, branch } = versionSource;
		const url = `https://raw.githubusercontent.com/${repository}/${encodeURIComponent(branch)}/version.md`;

		try {
			const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
			if (response.status === 404) return;
			if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}`);
			const markdown = await response.text();
			const version = markdown.match(/^\*\*Current version\*\* +`([^`\r\n]+)`/m)?.[1];
			const status = markdown.match(/^\*\*Status\*\* +([^\r\n]+)/m)?.[1].trim();
			if (!version || !status) throw new Error('version.md is missing its version or status');
			versions[id] = { version, status };
		} catch (error) {
			console.warn(`Unable to load project status for ${repository}@${branch}`, error);
		}
	}));
	return versions;
}
