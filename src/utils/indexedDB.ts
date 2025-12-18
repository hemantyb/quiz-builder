// IndexedDB utility for quiz persistence

const DB_NAME = 'QuizBuilderDB';
const DB_VERSION = 1;
const STORE_NAME = 'quizzes';

export interface QuizDB {
  id: string;
  question: string;
  options: string[];
  correctOption: number;
  createdAt: number;
  updatedAt: number;
}

export class QuizDBManager {
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        reject(new Error('Failed to open IndexedDB'));
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('createdAt', 'createdAt', { unique: false });
          store.createIndex('updatedAt', 'updatedAt', { unique: false });
        }
      };
    });
  }

  async saveQuiz(quiz: QuizDB): Promise<void> {
    if (!this.db) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      
      const quizWithTimestamp = {
        ...quiz,
        updatedAt: Date.now(),
        createdAt: quiz.createdAt || Date.now()
      };

      const request = store.put(quizWithTimestamp);

      request.onerror = () => {
        reject(new Error('Failed to save quiz'));
      };

      request.onsuccess = () => {
        resolve();
      };
    });
  }

  async getAllQuizzes(): Promise<QuizDB[]> {
    if (!this.db) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onerror = () => {
        reject(new Error('Failed to load quizzes'));
      };

      request.onsuccess = () => {
        const quizzes = request.result || [];
        // Sort by updatedAt descending (most recent first)
        quizzes.sort((a, b) => b.updatedAt - a.updatedAt);
        resolve(quizzes);
      };
    });
  }

  async deleteQuiz(id: string): Promise<void> {
    if (!this.db) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onerror = () => {
        reject(new Error('Failed to delete quiz'));
      };

      request.onsuccess = () => {
        resolve();
      };
    });
  }

  async clearAllQuizzes(): Promise<void> {
    if (!this.db) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.clear();

      request.onerror = () => {
        reject(new Error('Failed to clear quizzes'));
      };

      request.onsuccess = () => {
        resolve();
      };
    });
  }
}

// Export a singleton instance
export const quizDB = new QuizDBManager();