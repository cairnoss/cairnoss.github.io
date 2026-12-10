import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, FolderGit2, Globe, Star } from 'lucide-react';
import { GITHUB_ORG_URL } from '../data/cairnData';
import type { ProjectCatalog } from '../data/githubProjects';
import { GitHubIcon } from './TechIcons';

export function Projects({ catalog }: { catalog: ProjectCatalog }) {
	const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
	const languages = [...new Set(catalog.projects.flatMap((project) => project.languages))].sort();
	const filteredProjects = selectedLanguage === null
		? catalog.projects
		: catalog.projects.filter((project) => project.languages.includes(selectedLanguage));

	return (
		<section id="projects" className="border-b border-[var(--border-subtle)] py-20 sm:py-24">
			<div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
				{/* Section Header */}
				<div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
					<div className="max-w-2xl">
						<p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
							01 / Projects
						</p>
						<h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
							Public Projects
						</h2>
						<p className="mt-3 text-base text-[var(--text-secondary)]">
							Repositories from{' '}
							<a
								href={GITHUB_ORG_URL}
								target="_blank"
								rel="noopener noreferrer"
								className="font-mono text-sm text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--accent)]"
							>
								github.com/cairnoss
							</a>
							.
						</p>
					</div>

					<a
						href={GITHUB_ORG_URL}
						target="_blank"
						rel="noopener noreferrer"
						className="inline-flex items-center gap-2 self-start rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1.5 font-mono text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
					>
						<span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
						<span>github.com/cairnoss</span>
					</a>
				</div>

				{/* Language filters */}
				{languages.length > 0 && (
					<div
						className="mt-8 flex flex-wrap gap-2"
						role="group"
						aria-label="Filter projects by language"
					>
						{[null, ...languages].map((language) => {
							const active = selectedLanguage === language;
							return (
								<button
									key={language ?? 'all'}
									type="button"
									aria-pressed={active}
									onClick={() => setSelectedLanguage(language)}
									className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
										active
											? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
											: 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
									}`}
								>
									{language ?? 'All'}
								</button>
							);
						})}
					</div>
				)}

				{/* Project Cards Grid */}
				<div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
					{filteredProjects.map((project, idx) => (
						<motion.article
							key={project.id}
							layout
							initial={{ y: 12 }}
							whileInView={{ y: 0 }}
							viewport={{ once: true, amount: 0.15 }}
							transition={{ duration: 0.3, delay: idx * 0.04, ease: 'easeOut' }}
							whileHover={{ y: -3 }}
							className="cairn-card group flex flex-col justify-between rounded-xl p-5"
						>
							<div>
								{/* Top Row: Icon, Title, Status */}
								<div className="flex items-start justify-between gap-3">
									<div className="flex min-w-0 items-center gap-3">
										<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
											<FolderGit2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
										</div>
										<div className="min-w-0">
											<h3 className="truncate font-mono text-sm font-semibold text-[var(--text-primary)]">
												{project.name}
											</h3>
										</div>
									</div>

									{project.release && (
										<span className="shrink-0 font-mono text-xs text-[var(--text-muted)]">
											{`v${project.release.version}`}
										</span>
									)}
								</div>

								{/* Description */}
								{project.description && (
									<p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
										{project.description}
									</p>
								)}

								{project.release && (
									<p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
										{project.release.status}
									</p>
								)}

								{/* Tech Stack */}
								{project.languages.length > 0 && (
									<div className="mt-4 flex flex-wrap gap-1.5">
										{project.languages.map((tech) => (
											<span
												key={tech}
												className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
											>
												{tech}
											</span>
										))}
									</div>
								)}
							</div>

							{/* Bottom Row: Stars + Links */}
							<div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5 text-xs">
								<span
									className="inline-flex items-center gap-1.5 font-mono text-[var(--text-muted)]"
									title={`${project.stars} GitHub stars`}
								>
									<Star className="h-3.5 w-3.5" aria-hidden="true" />
									<span>{project.stars}</span>
									<span className="sr-only">GitHub stars</span>
								</span>

								<div className="flex items-center gap-3">
									{project.homepageUrl && (
										<a
											href={project.homepageUrl}
											target="_blank"
											rel="noopener noreferrer"
											className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
										>
											<Globe className="h-3.5 w-3.5" aria-hidden="true" />
											<span>Live</span>
											<ArrowUpRight className="h-3 w-3" aria-hidden="true" />
										</a>
									)}
									<a
										href={project.githubUrl}
										target="_blank"
										rel="noopener noreferrer"
										className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)] transition-colors hover:text-[var(--accent)]"
									>
										<GitHubIcon size={13} />
										<span>Repo</span>
										<ArrowUpRight className="h-3 w-3" aria-hidden="true" />
									</a>
								</div>
							</div>
						</motion.article>
					))}

					{/* Empty catalog state */}
					{filteredProjects.length === 0 && (
						<div className="cairn-card sm:col-span-2 lg:col-span-3 flex flex-col items-start justify-between gap-4 rounded-xl border-dashed p-6 sm:flex-row sm:items-center">
							<div>
								<h3 className="mt-1 text-base font-semibold text-[var(--text-primary)]">
									{catalog.unavailable ? 'GitHub projects are temporarily unavailable' : 'No public repositories found'}
								</h3>
							</div>
							<a
								href={GITHUB_ORG_URL}
								target="_blank"
								rel="noopener noreferrer"
								className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
							>
								<GitHubIcon size={14} />
								<span>Follow @cairnoss</span>
								<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
							</a>
						</div>
					)}
				</div>
			</div>
		</section>
	);
}
