import type { StatsDBType, StatsType } from "@/types/task";

export default function formatStats(stats: StatsDBType): StatsType {
	let {
		total = 0,
		todo = 0,
		in_progress = 0,
		done = 0,
		overdue = 0,
	} = stats || {};

	return {
		total,
		todo,
		inProgress: in_progress,
		done,
		overdue,
	};
}
