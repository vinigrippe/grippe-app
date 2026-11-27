export interface ProfileLink {
	label: string;
	href: string;
}

export interface Skill {
	title: string;
	tag: string;
	description: string;
}

export const profile = {
	name: "Vini Grippe",
	role: "Software Engineer",
	location: "Dublin, Ireland",
	email: "vini@grippe.dev",
	links: [
		{ label: "LinkedIn", href: "https://linkedin.com/in/viniciusgrippe" },
		{ label: "GitHub", href: "https://github.com/vinigrippe" },
	] satisfies ProfileLink[],
	resume: {
		label: "Download resume",
		href: "/vini-grippe-resume.pdf",
	} satisfies ProfileLink,
	about: {
		greeting: ["Hi, I'm Vini,", "Software Engineer", "Based in Dublin"],
		paragraphs: [
			"Software engineer with 5+ years building production web systems in React, TypeScript and Node.",
			"I automate manual workflows, test what I ship, and design for the people who use it.",
			"Trained as a chemical engineer in industrial systems, process analysis and optimisation, I bring a systems-thinking approach to how software runs and fails.",
		],
	},
	skills: {
		title: "What I do",
		items: [
			{
				title: "React & TypeScript",
				tag: "5+ yrs",
				description: "Production web systems, end to end.",
			},
			{
				title: "Node",
				tag: "Backend",
				description: "The server side of those same systems.",
			},
			{
				title: "Automation",
				tag: "Workflows",
				description: "Turning manual workflows into code.",
			},
			{ title: "Testing", tag: "Quality", description: "I test what I ship." },
			{
				title: "Product thinking",
				tag: "People",
				description: "Designing for the people who use it.",
			},
			{
				title: "Systems thinking",
				tag: "Ex-chem eng",
				description:
					"Process analysis and optimisation, applied to how software runs and fails.",
			},
		] satisfies Skill[],
	},
} as const;
