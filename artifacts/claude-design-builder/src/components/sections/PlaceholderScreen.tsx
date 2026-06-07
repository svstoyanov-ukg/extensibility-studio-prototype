import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

export function PlaceholderScreen({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: typeof Sparkles;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h2>
        <p className="text-slate-500 mt-1">{description}</p>
      </div>

      <div className="bg-white border border-dashed border-slate-300 rounded-xl py-20 px-6 flex flex-col items-center justify-center text-center shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center mb-5">
          <Icon className="w-8 h-8 text-emerald-700" />
        </div>
        <h3 className="text-lg font-semibold text-slate-800">{title} is coming soon</h3>
        <p className="text-sm text-slate-500 max-w-md mt-2">
          This area of the Extensibility Studio is part of the product roadmap. The full
          experience will land here in an upcoming release.
        </p>
        <div className="flex items-center gap-3 mt-6">
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
            <Sparkles className="w-4 h-4 mr-2" /> Request Early Access
          </Button>
          <Button variant="outline">View Roadmap</Button>
        </div>
      </div>
    </div>
  );
}
