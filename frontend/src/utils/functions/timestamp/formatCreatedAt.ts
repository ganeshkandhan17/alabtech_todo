import dayjs from "dayjs";

export default function formatCreatedAt(value: string | null): string {
	if (!value) return "—";
	const date = dayjs(value);
	return date.isValid() ? date.format("MMM D, YYYY · h:mm A") : "—";
}
