import { FilePlus, PlayCircle, Database } from "lucide-react";
import { Button } from "../components/ui/button";

interface EmptyStateProps {
  onAddQuiz: () => void;
}

export function EmptyState({ onAddQuiz }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="bg-blue-50 rounded-full p-6 mb-6">
        <PlayCircle className="w-12 h-12 text-blue-600" />
      </div>
      <h2 className="text-2xl font-semibold text-gray-900 mb-2">
        No quizzes yet
      </h2>
      <p className="text-gray-500 text-center mb-8 max-w-md">
        Create your first quiz to get started. Add questions, multiple choice options, and select the correct answer. Then test your knowledge by clicking on options!
      </p>
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
        <Database className="w-4 h-4" />
        <span>Your quizzes are saved automatically in your browser</span>
      </div>
      <Button
        onClick={onAddQuiz}
        className="px-8 bg-blue-600 hover:bg-blue-700"
      >
        <FilePlus className="w-4 h-4 mr-2" />
        Create Your First Quiz
      </Button>
    </div>
  );
}