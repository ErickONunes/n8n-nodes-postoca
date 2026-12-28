import type { IDataObject } from 'n8n-workflow';

const WALL_TIME = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?$/;

/** Text of a date parameter. Expressions such as {{ $now }} arrive as Luxon objects. */
function dateText(value: unknown): string {
	if (value === undefined || value === null) return '';
	if (value instanceof Date) return value.toISOString();
	const luxon = value as { toISO?: () => string | null };
	if (typeof luxon === 'object' && typeof luxon.toISO === 'function') return luxon.toISO() ?? '';
	return String(value).trim();
}

/** A time without offset is kept as it is: the API reads YYYY-MM-DDTHH:mm in the brand's time zone. */
export function toSchedule(value: unknown): string {
	const text = dateText(value);
	const wall = WALL_TIME.exec(text);
	return wall ? `${wall[1]}T${wall[2]}` : text;
}

function offsetMinutes(instant: number, timeZone: string): number {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone,
		hourCycle: 'h23',
		year: 'numeric',
		month: 'numeric',
		day: 'numeric',
		hour: 'numeric',
		minute: 'numeric',
		second: 'numeric',
	}).formatToParts(new Date(instant));
	const read = (type: string) => Number(parts.find((part) => part.type === type)?.value);
	const local = Date.UTC(
		read('year'),
		read('month') - 1,
		read('day'),
		read('hour'),
		read('minute'),
		read('second'),
	);
	return Math.round((local - instant) / 60_000);
}

/** Filters need an exact instant: a time without offset is read in the workflow's time zone. */
export function toInstant(value: unknown, timeZone: string): string {
	const text = dateText(value);
	const wall = WALL_TIME.exec(text);
	if (!wall) return text;
	const asUtc = Date.parse(`${wall[1]}T${wall[2]}:00Z`);
	const guess = asUtc - offsetMinutes(asUtc, timeZone) * 60_000;
	return new Date(asUtc - offsetMinutes(guess, timeZone) * 60_000).toISOString();
}

/** Day of a date parameter, as YYYY-MM-DD. */
export const toDay = (value: unknown) => dateText(value).slice(0, 10);

/** Accepts an array (from an expression) or text separated by commas. */
export function toList(value: unknown): string[] {
	const list = Array.isArray(value) ? value : String(value ?? '').split(',');
	return list.map((entry) => String(entry).trim()).filter(Boolean);
}

/** Turns the "Networks" field into the API's variants. */
export function toVariants(value: IDataObject): IDataObject[] {
	const entries = (value.network as IDataObject[] | undefined) ?? [];
	return entries.map((entry) => {
		const options: Record<string, string> = {};
		const chosen = (entry.options as IDataObject | undefined) ?? {};
		if (entry.network === 'youtube')
			options.privacyStatus = String(chosen.youtubePrivacy ?? 'private');
		if (entry.network === 'tiktok')
			options.privacyLevel = String(chosen.tiktokPrivacy ?? 'SELF_ONLY');
		if (entry.network === 'pinterest' && chosen.pinterestBoardId) {
			options.boardId = String(chosen.pinterestBoardId);
		}
		const extra = ((chosen.extra as IDataObject | undefined)?.option as IDataObject[]) ?? [];
		for (const { name, value: optionValue } of extra) {
			if (name) options[String(name).trim()] = String(optionValue ?? '');
		}
		return {
			network: entry.network,
			format: entry.format,
			text: String(entry.text ?? ''),
			...(chosen.title ? { title: String(chosen.title) } : {}),
			...(chosen.firstComment ? { firstComment: String(chosen.firstComment) } : {}),
			options,
		};
	});
}
