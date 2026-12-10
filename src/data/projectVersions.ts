import { PROJECTS } from './cairnData';

export interface ProjectVersion {
	version: string;
	status: string;
	cached?: boolean;
}

const lastKnownVersions: Record<string, ProjectVersion> = {
	"camora": {
		"version": "0.1.0",
		"status": "Source builds and Windows x64 packaging are documented. macOS virtual camera output is pending."
	},
	"trueshh": {
		"version": "1.0.0",
		"status": "Desktop build and packaging workflows are available in the repository."
	},
	"visnex": {
		"version": "0.1.0",
		"status": "Simulation mode has been verified. Linux NVIDIA GPU and container checks are pending in the implementation record."
	}
};

export async function loadProjectVersions(token?: string): Promise<Record<string, ProjectVersion>> {
	const headers = new Headers({ Accept: 'application/vnd.github.raw+json' });
	if (token) headers.set('Authorization', `Bearer ${token}`);

	const versions: Record<string, ProjectVersion> = {};
	await Promise.all(PROJECTS.map(async ({ id, versionSource }) => {
		if (!versionSource) return;
		const { repository, branch } = versionSource;
		const url = `https://api.github.com/repos/${repository}/contents/version.md?ref=${encodeURIComponent(branch)}`;

		try {
			const response = await fetch(url, { headers, signal: AbortSignal.timeout(5000) });
			if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}`);
			const markdown = await response.text();
			const version = markdown.match(/^\*\*Current version\*\* +`([^`\r\n]+)`/m)?.[1];
			const status = markdown.match(/^\*\*Status\*\* +([^\r\n]+)/m)?.[1].trim();
			if (!version || !status) throw new Error('version.md is missing its version or status');
			versions[id] = { version, status };
		} catch (error) {
			const lastKnown = lastKnownVersions[id];
			if (lastKnown) versions[id] = { ...lastKnown, cached: true };
			console.warn(`Unable to load project status for ${repository}@${branch}`, error);
		}
	}));
	return versions;
}
