export default function isOverdue(dueDate: string | null, status: string): boolean {
	if (!dueDate || status === "done") return false;
	const today = new Date();
	today.setHours(0, 0, 0, 0);
	const due = new Date(dueDate + "T00:00:00");
	return due < today;
}
