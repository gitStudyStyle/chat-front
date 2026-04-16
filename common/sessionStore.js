const sessionStore = {
  /**
   * 세션스토리지에 저장데이터 읽기
   * @param {*} key 
   * @returns 
   */
  get(key) {
    if (!key) return {};
    try {
      const raw = sessionStorage.getItem(key);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      console.warn(`[sessionStore] parse error (${key})`, e);
      return {};
    }
  },

  /**
   * 세션스토리지 저장
   * @param {*} key 
   * @param {*} obj 
   * @returns 
   */
  set(key, obj = {}) {
    if (!key) return;
    if (typeof obj !== 'object') {
      throw new Error('sessionStore.set expects an object');
    }
    sessionStorage.setItem(key, JSON.stringify(obj));
  },

  /**
   * 세션스토리지 병합
   * @param {*} key 
   * @param {*} obj 
   * @returns 
   */
  merge(key, obj = {}) {
    if (!key) return;
    if (typeof obj !== 'object') {
      throw new Error('sessionStore.merge expects an object');
    }
    const current = this.get(key);
    sessionStorage.setItem(
      key,
      JSON.stringify({ ...current, ...obj })
    );
  },

  /**
   * 세션스토리지 삭제
   * @param {*} key 
   * @returns 
   */
  remove(key) {
    if (!key) return;
    sessionStorage.removeItem(key);
  },

  /**
   * 세션 스토리지 전체삭제
   */
  clearAll() {
    sessionStorage.clear();
  }
};
