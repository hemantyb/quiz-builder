import { useState, useEffect } from "react";
import { QuizCard } from "./components/QuizCard";
import { QuizFormModal } from "./components/QuizFormModal";
import { EmptyState } from "./components/EmptyState";
import { Button } from "./components/ui/button";
import { Plus, PlayCircle } from "lucide-react";
import { quizDB } from "./utils/indexedDB";
import type { QuizDB } from "./utils/indexedDB";

export interface Quiz {
  id: string;
  question: string;
  options: string[];
  correctOption: number;
}

export default function QuizBuilder() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load quizzes from IndexedDB on component mount
  useEffect(() => {
    const loadQuizzes = async () => {
      try {
        await quizDB.init();
        const savedQuizzes = await quizDB.getAllQuizzes();
        // Convert QuizDB to Quiz format (remove timestamps)
        const quizzes: Quiz[] = savedQuizzes.map(
          ({ createdAt, updatedAt, ...quiz }) => quiz,
        );
        setQuizzes(quizzes);
      } catch (error) {
        console.error("Failed to load quizzes:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadQuizzes();
  }, []);

  const handleAddQuiz = () => {
    setEditingQuiz(null);
    setIsModalOpen(true);
  };

  const handleEditQuiz = (quiz: Quiz) => {
    setEditingQuiz(quiz);
    setIsModalOpen(true);
  };

  const handleSaveQuiz = async (quizData: Omit<Quiz, "id">) => {
    try {
      if (editingQuiz) {
        // Update existing quiz
        const updatedQuiz: QuizDB = {
          ...quizData,
          id: editingQuiz.id,
          createdAt: Date.now(), // Use existing or fallback to now
          updatedAt: Date.now(),
        };
        await quizDB.saveQuiz(updatedQuiz);
        setQuizzes(
          quizzes.map((q) =>
            q.id === editingQuiz.id ? { ...quizData, id: editingQuiz.id } : q,
          ),
        );
      } else {
        // Create new quiz
        const newQuiz: QuizDB = {
          ...quizData,
          id: crypto.randomUUID(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        await quizDB.saveQuiz(newQuiz);
        setQuizzes([...quizzes, { ...quizData, id: newQuiz.id }]);
      }
      setIsModalOpen(false);
      setEditingQuiz(null);
    } catch (error) {
      console.error("Failed to save quiz:", error);
      // You could show an error message to the user here
    }
  };

  const handleDeleteQuiz = async (id: string) => {
    try {
      await quizDB.deleteQuiz(id);
      setQuizzes(quizzes.filter((q) => q.id !== id));
    } catch (error) {
      console.error("Failed to delete quiz:", error);
      // You could show an error message to the user here
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <PlayCircle className="w-12 h-12 text-blue-600 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-500">Loading your quizzes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-100 bg-white/95 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <PlayCircle className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  QuizBuilder
                </h1>
                <p className="text-sm text-gray-500">
                  Create and test your knowledge
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500">
                {quizzes.length} {quizzes.length === 1 ? "quiz" : "quizzes"}
              </span>
              {quizzes.length > 0 && (
                <Button
                  onClick={handleAddQuiz}
                  variant="outline"
                  className="border-blue-600 text-blue-600 hover:bg-blue-50"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Quiz
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {quizzes.length === 0 ? (
          <EmptyState onAddQuiz={handleAddQuiz} />
        ) : (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-lg font-medium text-gray-700 mb-2">
                Test Your Knowledge
              </h2>
              <p className="text-sm text-gray-500">
                Click on any option to check if you know the correct answer
              </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 auto-rows-fr">
              {quizzes.map((quiz) => (
                <QuizCard
                  key={quiz.id}
                  quiz={quiz}
                  onEdit={() => handleEditQuiz(quiz)}
                  onDelete={() => handleDeleteQuiz(quiz.id)}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Floating Add Button - Only show when there are quizzes */}
      {quizzes.length > 0 && (
        <Button
          onClick={handleAddQuiz}
          size="lg"
          className="fixed bottom-8 right-8 rounded-full w-14 h-14 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110 bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-6 h-6" />
        </Button>
      )}

      {/* Quiz Form Modal */}
      <QuizFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingQuiz(null);
        }}
        onSave={handleSaveQuiz}
        editingQuiz={editingQuiz}
      />
    </div>
  );
}
