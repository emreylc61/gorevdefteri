import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { CheckCircle2, Circle, Trash2, Edit2, Plus, Check, X, Archive } from "lucide-react";
import { toast } from "sonner";

interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: Date;
  archivedAt?: Date;
}

export default function GorevDefteri() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const [showArchived, setShowArchived] = useState(false);

  useEffect(() => {
    const savedTodos = localStorage.getItem("todos");
    if (savedTodos) {
      try {
        const parsed = JSON.parse(savedTodos);
        setTodos(parsed.map((todo: any) => ({
          ...todo,
          createdAt: new Date(todo.createdAt),
          archivedAt: todo.archivedAt ? new Date(todo.archivedAt) : undefined,
        })));
      } catch (error) {
        console.error("LocalStorage yükleme hatası:", error);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    if (!inputValue.trim()) {
      toast.error("Görev başlığı boş olamaz!");
      return;
    }

    const newTodo: Todo = {
      id: Date.now().toString(),
      title: inputValue.trim(),
      completed: false,
      createdAt: new Date(),
    };

    setTodos([newTodo, ...todos]);
    setInputValue("");
    toast.success("Görev eklendi! ✨");
  };

  const getFilteredTodos = () => {
    let filtered = todos;

    if (showArchived) {
      filtered = filtered.filter((todo) => todo.archivedAt);
    } else {
      filtered = filtered.filter((todo) => !todo.archivedAt);
    }

    switch (filter) {
      case "active":
        return filtered.filter((todo) => !todo.completed);
      case "completed":
        return filtered.filter((todo) => todo.completed);
      default:
        return filtered;
    }
  };

  const updateTodo = (id: string, newTitle: string) => {
    if (!newTitle.trim()) {
      toast.error("Görev başlığı boş olamaz!");
      return;
    }

    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, title: newTitle.trim() } : todo
      )
    );
    setEditingId(null);
    setEditingValue("");
    toast.success("Görev güncellendi! 📝");
  };

  const toggleTodo = (id: string) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const archiveTodo = (id: string) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id
          ? { ...todo, archivedAt: new Date() }
          : todo
      )
    );
    toast.success("Görev arşivlendi! 📦");
  };

  const unarchiveTodo = (id: string) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id
          ? { ...todo, archivedAt: undefined }
          : todo
      )
    );
    toast.success("Görev geri alındı! ↩️");
  };

  const deleteTodo = (id: string) => {
    const deletedTodo = todos.find((t) => t.id === id);
    setTodos(todos.filter((todo) => todo.id !== id));

    toast.success("Görev silindi", {
      action: {
        label: "Geri Al",
        onClick: () => {
          if (deletedTodo) {
            setTodos([...todos, deletedTodo]);
            toast.success("Görev geri alındı! ↩️");
          }
        },
      },
    });
  };

  const filteredTodos = getFilteredTodos();
  const completedCount = todos.filter((t) => t.completed && !t.archivedAt).length;
  const activeCount = todos.filter((t) => !t.completed && !t.archivedAt).length;
  const archivedCount = todos.filter((t) => t.archivedAt).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
              <Check className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">Görev Defteri</h1>
          </div>
          <p className="text-gray-600 text-lg">Günlük görevlerinizi organize edin ve başarılı olun</p>
        </div>

        <Card className="p-6 mb-8 shadow-lg border-0">
          <div className="flex gap-3">
            <Input
              type="text"
              placeholder="Yeni görev ekle..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter") {
                  addTodo();
                }
              }}
              className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
            />
            <Button
              onClick={addTodo}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition-all hover:scale-105"
            >
              <Plus className="w-5 h-5" />
              Ekle
            </Button>
          </div>
        </Card>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card className="p-4 text-center shadow-md border-0">
            <div className="text-3xl font-bold text-blue-600">{todos.filter(t => !t.archivedAt).length}</div>
            <div className="text-sm text-gray-600 mt-1">Toplam Görev</div>
          </Card>
          <Card className="p-4 text-center shadow-md border-0">
            <div className="text-3xl font-bold text-green-600">{completedCount}</div>
            <div className="text-sm text-gray-600 mt-1">Tamamlanan</div>
          </Card>
          <Card className="p-4 text-center shadow-md border-0">
            <div className="text-3xl font-bold text-orange-600">{activeCount}</div>
            <div className="text-sm text-gray-600 mt-1">Bekleyen</div>
          </Card>
        </div>

        <div className="flex gap-2 mb-6 flex-wrap">
          <Button
            onClick={() => {
              setShowArchived(false);
              setFilter("all");
            }}
            variant={!showArchived && filter === "all" ? "default" : "outline"}
            className={`flex-1 transition-all ${
              !showArchived && filter === "all"
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-700 border-2 border-gray-200 hover:border-blue-300"
            }`}
          >
            Tümü
          </Button>
          <Button
            onClick={() => {
              setShowArchived(false);
              setFilter("active");
            }}
            variant={!showArchived && filter === "active" ? "default" : "outline"}
            className={`flex-1 transition-all ${
              !showArchived && filter === "active"
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-700 border-2 border-gray-200 hover:border-blue-300"
            }`}
          >
            Aktif
          </Button>
          <Button
            onClick={() => {
              setShowArchived(false);
              setFilter("completed");
            }}
            variant={!showArchived && filter === "completed" ? "default" : "outline"}
            className={`flex-1 transition-all ${
              !showArchived && filter === "completed"
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-700 border-2 border-gray-200 hover:border-blue-300"
            }`}
          >
            Tamamlanan
          </Button>
          <Button
            onClick={() => setShowArchived(!showArchived)}
            variant={showArchived ? "default" : "outline"}
            className={`flex-1 transition-all ${
              showArchived
                ? "bg-purple-600 text-white"
                : "bg-white text-gray-700 border-2 border-gray-200 hover:border-purple-300"
            }`}
          >
            <Archive className="w-4 h-4 mr-2" />
            Arşiv ({archivedCount})
          </Button>
        </div>

        <div className="space-y-3">
          {filteredTodos.length === 0 ? (
            <Card className="p-12 text-center shadow-md border-0">
              <div className="text-gray-400 mb-2">
                <Circle className="w-12 h-12 mx-auto opacity-30" />
              </div>
              <p className="text-gray-500 text-lg">
                {showArchived
                  ? "Arşivlenmiş görev yok"
                  : filter === "all"
                  ? "Henüz görev yok. Yeni bir görev ekleyin!"
                  : filter === "active"
                  ? "Tamamlanmış görev yok!"
                  : "Henüz tamamlanan görev yok."}
              </p>
            </Card>
          ) : (
            filteredTodos.map((todo) => (
              <Card
                key={todo.id}
                className={`p-4 shadow-md border-0 transition-all hover:shadow-lg ${
                  todo.completed ? "bg-gray-50" : "bg-white"
                }`}
              >
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => toggleTodo(todo.id)}
                    className="flex-shrink-0 text-gray-400 hover:text-blue-600 transition-colors"
                  >
                    {todo.completed ? (
                      <CheckCircle2 className="w-6 h-6 text-green-600" />
                    ) : (
                      <Circle className="w-6 h-6" />
                    )}
                  </button>

                  {editingId === todo.id ? (
                    <div className="flex-1 flex gap-2">
                      <Input
                        type="text"
                        value={editingValue}
                        onChange={(e) => setEditingValue(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            updateTodo(todo.id, editingValue);
                          }
                        }}
                        className="flex-1 px-3 py-2 border-2 border-blue-500 rounded-lg"
                        autoFocus
                      />
                      <Button
                        onClick={() => updateTodo(todo.id, editingValue)}
                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg transition-all"
                        size="sm"
                      >
                        <Check className="w-4 h-4" />
                      </Button>
                      <Button
                        onClick={() => {
                          setEditingId(null);
                          setEditingValue("");
                        }}
                        variant="outline"
                        className="px-3 py-2 rounded-lg"
                        size="sm"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex-1">
                      <p
                        className={`text-base transition-all ${
                          todo.completed
                            ? "text-gray-400 line-through"
                            : "text-gray-900"
                        }`}
                      >
                        {todo.title}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(todo.createdAt).toLocaleDateString("tr-TR")}
                      </p>
                    </div>
                  )}

                  {editingId !== todo.id && (
                    <div className="flex gap-2 flex-shrink-0">
                      {todo.completed && !todo.archivedAt && (
                        <button
                          onClick={() => archiveTodo(todo.id)}
                          className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-all"
                          title="Arşivle"
                        >
                          <Archive className="w-5 h-5" />
                        </button>
                      )}
                      {todo.archivedAt && (
                        <button
                          onClick={() => unarchiveTodo(todo.id)}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          title="Arşivden çıkar"
                        >
                          <Check className="w-5 h-5" />
                        </button>
                      )}
                      {!todo.archivedAt && (
                        <button
                          onClick={() => {
                            setEditingId(todo.id);
                            setEditingValue(todo.title);
                          }}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                      )}
                      <button
                        onClick={() => deleteTodo(todo.id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>
              </Card>
            ))
          )}
        </div>

        <div className="mt-12 text-center text-gray-500 text-sm">
          <p>💡 Enter tuşu ile görev ekleyebilirsiniz</p>
        </div>
      </div>
    </div>
  );
}
