/**
 * LoadingManager - Manages loading states, progress, and error handling
 * Provides professional UX for data and model loading
 */

class LoadingManager {
  constructor() {
    this.isLoading = false;
    this.progress = 0;
    this.currentTask = '';
    this.error = null;
    this.callbacks = {
      start: [],
      progress: [],
      complete: [],
      error: []
    };
  }

  /**
   * Start loading with a task description
   */
  startLoading(taskName) {
    this.isLoading = true;
    this.progress = 0;
    this.currentTask = taskName;
    this.error = null;
    this._notify('start', { task: taskName });
  }

  /**
   * Update progress
   */
  updateProgress(progress, taskUpdate = null) {
    this.progress = Math.min(100, Math.max(0, progress));
    if (taskUpdate) this.currentTask = taskUpdate;
    this._notify('progress', { progress: this.progress, task: this.currentTask });
  }

  /**
   * Complete loading
   */
  completeLoading() {
    this.isLoading = false;
    this.progress = 100;
    this.error = null;
    this._notify('complete', {});
  }

  /**
   * Handle error during loading
   */
  handleError(errorMessage, context = {}) {
    this.isLoading = false;
    this.error = {
      message: errorMessage,
      timestamp: new Date(),
      context: context
    };
    console.error('Loading error:', errorMessage, context);
    this._notify('error', { error: errorMessage, context: context });
  }

  /**
   * Register callback for loading events
   */
  on(event, callback) {
    if (this.callbacks[event]) {
      this.callbacks[event].push(callback);
    }
  }

  /**
   * Unregister callback
   */
  off(event, callback) {
    if (this.callbacks[event]) {
      this.callbacks[event] = this.callbacks[event].filter(cb => cb !== callback);
    }
  }

  /**
   * Notify all listeners of an event
   */
  _notify(event, data) {
    if (this.callbacks[event]) {
      this.callbacks[event].forEach(cb => cb(data));
    }
  }

  /**
   * Retry loading with exponential backoff
   */
  async retryWithBackoff(fn, maxRetries = 3, baseDelay = 1000) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        if (attempt === maxRetries) {
          throw error;
        }
        const delay = baseDelay * Math.pow(2, attempt - 1);
        console.warn(`Retry attempt ${attempt} failed, retrying in ${delay}ms:`, error);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
}

window.LoadingManager = LoadingManager;
