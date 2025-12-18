import { useState } from "react";
import { Card, CardContent, CardHeader } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Edit, Trash2, CheckCircle, XCircle, Eye } from "lucide-react";
import type { Quiz } from "../App";

interface QuizCardProps {
  quiz: Quiz;
  onEdit: () => void;
  onDelete: () => void;
}

export function QuizCard({ quiz, onEdit, onDelete }: QuizCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const handleOptionClick = (index: number) => {
    setSelectedOption(index);
    setShowAnswer(true);
  };

  const resetQuiz = () => {
    setSelectedOption(null);
    setShowAnswer(false);
  };

  return (
    <Card
      className="relative transition-all duration-200 hover:shadow-lg hover:scale-[1.02] cursor-pointer bg-white border-gray-200 h-full flex flex-col"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <CardHeader className="pb-3 flex-shrink-0">
        <div className="flex items-start justify-between">
          <h3 className="font-semibold text-gray-900 text-base leading-relaxed flex-1 pr-2 break-words">
            {quiz.question}
          </h3>
        </div>
      </CardHeader>

      <CardContent className="space-y-2 flex-1 flex flex-col">
        <div className="space-y-2 flex-1">
          {quiz.options.map((option, index) => {
            const isSelected = selectedOption === index;
            const isCorrect = index === quiz.correctOption;
            const showResult = showAnswer && isSelected;

            return (
              <button
                key={index}
                onClick={() => handleOptionClick(index)}
                disabled={showAnswer}
                className={`w-full text-left p-3 rounded-md transition-all duration-200 border ${
                  !showAnswer
                    ? "bg-gray-50 border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                    : showResult && isCorrect
                      ? "bg-green-50 border-green-300"
                      : showResult && !isCorrect
                        ? "bg-red-50 border-red-300"
                        : isCorrect && showAnswer
                          ? "bg-green-50 border-green-300"
                          : "bg-gray-50 border-gray-200"
                } ${!showAnswer ? "cursor-pointer" : "cursor-default"}`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-500 w-6 flex-shrink-0">
                    {String.fromCharCode(65 + index)}.
                  </span>
                  <span className="text-sm text-gray-700 flex-1 break-words">
                    {option}
                  </span>
                  {showResult && isCorrect && (
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                  )}
                  {showResult && !isCorrect && (
                    <XCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                  )}
                  {!showResult && isCorrect && showAnswer && (
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Quiz Controls */}
        {showAnswer && (
          <div className="flex items-center justify-between pt-3 border-t border-gray-100 flex-shrink-0">
            <span
              className={`text-sm font-medium ${
                selectedOption === quiz.correctOption
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {selectedOption === quiz.correctOption
                ? "✓ Correct!"
                : "✗ Incorrect. Try again!"}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={resetQuiz}
              className="h-7 px-3 text-xs"
            >
              Reset
            </Button>
          </div>
        )}

        {!showAnswer && (
          <div className="flex items-center justify-center pt-2 flex-shrink-0">
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <Eye className="w-3 h-3" />
              Click an option to check your answer
            </span>
          </div>
        )}
      </CardContent>

      {/* Action Buttons */}
      <div
        className={`absolute top-3 right-3 flex gap-1 transition-opacity duration-200 ${
          isHovered ? "opacity-100" : "opacity-0"
        }`}
      >
        <Button
          variant="outline"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onEdit();
          }}
          className="h-8 w-8 p-0 bg-white hover:bg-gray-50"
        >
          <Edit className="w-3 h-3" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="h-8 w-8 p-0 bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-200"
        >
          <Trash2 className="w-3 h-3" />
        </Button>
      </div>
    </Card>
  );
}
