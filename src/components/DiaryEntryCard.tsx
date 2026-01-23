import Link from 'next/link';
import { format } from 'date-fns';
import { Tag as TagIcon, Calendar as CalendarIcon } from 'lucide-react';
import { Card, CardHeader, CardContent, CardTitle } from './ui/Card';

interface DiaryEntryCardProps {
    entry: any; // Using any for simplicity in prototype, ideally specific type
}

export function DiaryEntryCard({ entry }: DiaryEntryCardProps) {
    return (
        <Link href={`/diary/${entry.id}`} className="block group">
            <Card className="hover:border-sky-500/50 transition-colors h-full">
                <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                        <CardTitle className="group-hover:text-sky-400 transition-colors line-clamp-1">
                            {entry.title}
                        </CardTitle>
                        <span className="text-xs text-slate-500 flex items-center gap-1 shrink-0">
                            <CalendarIcon className="h-3 w-3" />
                            {format(new Date(entry.examinationDate), 'MMM d, yyyy')}
                        </span>
                    </div>
                </CardHeader>
                <CardContent className="pt-0">
                    <p className="text-slate-400 text-sm line-clamp-3 mb-4">
                        {entry.content}
                        {/* Note: In real app, strip HTML tags if rich text */}
                    </p>

                    <div className="flex flex-wrap gap-2 mt-auto">
                        {entry.tags.map((tag: any) => (
                            <span
                                key={tag.id}
                                className="px-2 py-1 bg-slate-800 text-slate-300 text-xs rounded-md flex items-center gap-1"
                            >
                                <TagIcon className="h-3 w-3 opacity-70" />
                                {tag.name}
                            </span>
                        ))}
                        {entry.images.length > 0 && (
                            <span className="px-2 py-1 bg-slate-800 text-sky-400 text-xs rounded-md">
                                {entry.images.length} Image{entry.images.length > 1 ? 's' : ''}
                            </span>
                        )}
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}
