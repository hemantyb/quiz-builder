import { useState, useEffect } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group";
import { X } from "lucide-react";
import type { Quiz } from "../App";

interface QuizFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (quizData: Omit<Quiz, "id">) => void;
  editingQuiz: Quiz | null;
}

export function QuizFormModal({
  isOpen,
  onClose,
  onSave,
  editingQuiz,
}: QuizFormModalProps) {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctOption, setCorrectOption] = useState(0);

  useEffect(() => {
    if (editingQuiz) {
      setQuestion(editingQuiz.question);
      setOptions(editingQuiz.options);
      setCorrectOption(editingQuiz.correctOption);
    } else {
      setQuestion("");
      setOptions(["", "", "", ""]);
      setCorrectOption(0);
    }
  }, [editingQuiz, isOpen]);

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!question.trim() || options.some((opt) => !opt.trim())) {
      return;
    }

    onSave({
      question: question.trim(),
      options: options.map((opt) => opt.trim()),
      correctOption,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-[600px] w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900">
            {editingQuiz ? "Edit Quiz" : "Create New Quiz"}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0 hover:bg-gray-100"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Question Input */}
          <div className="space-y-2">
            <Label
              htmlFor="question"
              className="text-sm font-medium text-gray-700"
            >
              Question
            </Label>
            <Input
              id="question"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Type your question..."
              className="w-full"
              autoFocus
            />
          </div>

          {/* Options */}
          <div className="space-y-4">
            <Label className="text-sm font-medium text-gray-700">
              Answer Options
            </Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {options.map((option, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-500 w-6">
                      {String.fromCharCode(65 + index)}.
                    </span>
                    <Input
                      value={option}
                      onChange={(e) =>
                        handleOptionChange(index, e.target.value)
                      }
                      placeholder={`Option ${String.fromCharCode(65 + index)}`}
                      className="flex-1"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Correct Answer Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-gray-700">
              Correct Answer
            </Label>
            <RadioGroup
              value={correctOption.toString()}
              onValueChange={(value) => setCorrectOption(parseInt(value))}
              className="flex flex-wrap gap-4"
            >
              {options.map((option, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <RadioGroupItem
                    value={index.toString()}
                    id={`option-${index}`}
                    disabled={!option.trim()}
                  />
                  <Label
                    htmlFor={`option-${index}`}
                    className="text-sm font-medium cursor-pointer"
                  >
                    {String.fromCharCode(65 + index)}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="px-6"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="px-6 bg-blue-600 hover:bg-blue-700"
              disabled={!question.trim() || options.some((opt) => !opt.trim())}
            >
              {editingQuiz ? "Save Changes" : "Create Quiz"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
