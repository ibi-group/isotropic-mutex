import _Error from 'isotropic-error';
import _make from 'isotropic-make';
import _TimeoutCancel from 'isotropic-timeout-cancel';

const _noop = () => {
    // Do nothing
};

export default _make('Mutex', {
    cancelAll ({
        reason,
        signal
    } = {}) {
        if (signal && !signal.aborted) {
            if (!this._signalListenerMap) {
                this._signalListenerMap = new Map();
            }

            if (!this._signalListenerMap.has(signal)) {
                const listener = () => {
                    this.cancelAll({
                        signal
                    });
                };

                signal.addEventListener('abort', listener, {
                    once: true
                });

                this._signalListenerMap.set(signal, listener);
            }

            return this;
        }

        for (const cancelFunction of [
            ...this._pendingCancelFunctionSet
        ]) {
            cancelFunction({
                reason,
                signal
            });
        }

        return this;
    },
    exclusive ({
        resource,
        signal,
        timeout
    }) {
        const {
            promise,
            reject,
            resolve
        } = Promise.withResolvers();

        promise.cancel = _noop;
        promise.mode = 'exclusive';

        if (signal?.aborted) {
            reject(_Error({
                details: {
                    mode: 'exclusive',
                    resource
                },
                error: signal.reason,
                message: 'Lock request aborted',
                name: 'AbortError'
            }));

            return promise;
        }

        let lock = this._lockByResourceMap.get(resource);

        if (!lock) {
            lock = this._createLock();

            this._lockByResourceMap.set(resource, lock);
        }

        {
            const id = Symbol('exclusiveLockId'),
                unlock = () => {
                    if (lock.exclusiveLockId === id) {
                        lock.exclusiveLockId = null;

                        this._update({
                            lock,
                            resource
                        });
                    }
                };

            if (lock.exclusiveLockId || lock.sharedLockIdSet.size || lock.upgradableLockId) {
                promise.cancel = this._createPendingRequest({
                    grant: () => {
                        lock.exclusiveLockId = id;

                        resolve({
                            mode: 'exclusive',
                            unlock,
                            [Symbol.dispose]: unlock
                        });
                    },
                    lock,
                    mode: 'exclusive',
                    register: queuedCallback => {
                        lock.exclusiveLockQueue.push(queuedCallback);
                    },
                    reject,
                    resource,
                    signal,
                    timeout,
                    unregister: queuedCallback => {
                        lock.exclusiveLockQueue.splice(lock.exclusiveLockQueue.indexOf(queuedCallback), 1);
                    }
                });
            } else {
                lock.exclusiveLockId = id;

                resolve({
                    mode: 'exclusive',
                    unlock,
                    [Symbol.dispose]: unlock
                });
            }
        }

        return promise;
    },
    shared ({
        resource,
        signal,
        timeout
    }) {
        const {
            promise,
            reject,
            resolve
        } = Promise.withResolvers();

        promise.cancel = _noop;
        promise.mode = 'shared';

        if (signal?.aborted) {
            reject(_Error({
                details: {
                    mode: 'shared',
                    resource
                },
                error: signal.reason,
                message: 'Lock request aborted',
                name: 'AbortError'
            }));

            return promise;
        }

        let lock = this._lockByResourceMap.get(resource);

        if (!lock) {
            lock = this._createLock();

            this._lockByResourceMap.set(resource, lock);
        }

        {
            const id = Symbol('sharedLockId'),
                unlock = () => {
                    if (lock.sharedLockIdSet.has(id)) {
                        lock.sharedLockIdSet.delete(id);

                        this._update({
                            lock,
                            resource
                        });
                    }
                };

            if (lock.exclusiveLockId || lock.exclusiveLockQueue.length || lock.upgradeCallbackFunction) {
                promise.cancel = this._createPendingRequest({
                    grant: () => {
                        lock.sharedLockIdSet.add(id);

                        resolve({
                            mode: 'shared',
                            unlock,
                            [Symbol.dispose]: unlock
                        });
                    },
                    lock,
                    mode: 'shared',
                    register: queuedCallback => {
                        lock.sharedLockQueue.push(queuedCallback);
                    },
                    reject,
                    resource,
                    signal,
                    timeout,
                    unregister: queuedCallback => {
                        lock.sharedLockQueue.splice(lock.sharedLockQueue.indexOf(queuedCallback), 1);
                    }
                });
            } else {
                lock.sharedLockIdSet.add(id);

                resolve({
                    mode: 'shared',
                    unlock,
                    [Symbol.dispose]: unlock
                });
            }
        }

        return promise;
    },
    tryExclusive ({
        resource
    }) {
        let lock = this._lockByResourceMap.get(resource);

        if (lock) {
            if (lock.exclusiveLockId || lock.sharedLockIdSet.size || lock.upgradableLockId) {
                return null;
            }
        } else {
            lock = this._createLock();

            this._lockByResourceMap.set(resource, lock);
        }

        {
            const id = Symbol('exclusiveLockId'),
                unlock = () => {
                    if (lock.exclusiveLockId === id) {
                        lock.exclusiveLockId = null;

                        this._update({
                            lock,
                            resource
                        });
                    }
                };

            lock.exclusiveLockId = id;

            return {
                mode: 'exclusive',
                unlock,
                [Symbol.dispose]: unlock
            };
        }
    },
    tryShared ({
        resource
    }) {
        let lock = this._lockByResourceMap.get(resource);

        if (lock) {
            if (lock.exclusiveLockId || lock.exclusiveLockQueue.length || lock.upgradeCallbackFunction) {
                return null;
            }
        } else {
            lock = this._createLock();

            this._lockByResourceMap.set(resource, lock);
        }

        {
            const id = Symbol('sharedLockId'),
                unlock = () => {
                    if (lock.sharedLockIdSet.has(id)) {
                        lock.sharedLockIdSet.delete(id);

                        this._update({
                            lock,
                            resource
                        });
                    }
                };

            lock.sharedLockIdSet.add(id);

            return {
                mode: 'shared',
                unlock,
                [Symbol.dispose]: unlock
            };
        }
    },
    tryUpgradable ({
        resource
    }) {
        let lock = this._lockByResourceMap.get(resource);

        if (lock) {
            if (lock.exclusiveLockId || lock.exclusiveLockQueue.length || lock.upgradableLockId) {
                return null;
            }
        } else {
            lock = this._createLock();

            this._lockByResourceMap.set(resource, lock);
        }

        return this._grantUpgradableLock({
            id: Symbol('upgradableLockId'),
            lock,
            resource
        });
    },
    upgradable ({
        resource,
        signal,
        timeout
    }) {
        const {
            promise,
            reject,
            resolve
        } = Promise.withResolvers();

        promise.cancel = _noop;
        promise.mode = 'upgradable';

        if (signal?.aborted) {
            reject(_Error({
                details: {
                    mode: 'upgradable',
                    resource
                },
                error: signal.reason,
                message: 'Lock request aborted',
                name: 'AbortError'
            }));

            return promise;
        }

        let lock = this._lockByResourceMap.get(resource);

        if (!lock) {
            lock = this._createLock();

            this._lockByResourceMap.set(resource, lock);
        }

        {
            const id = Symbol('upgradableLockId');

            if (lock.exclusiveLockId || lock.exclusiveLockQueue.length || lock.upgradableLockId) {
                promise.cancel = this._createPendingRequest({
                    grant: () => {
                        resolve(this._grantUpgradableLock({
                            id,
                            lock,
                            resource
                        }));
                    },
                    lock,
                    mode: 'upgradable',
                    register: queuedCallback => {
                        lock.upgradableLockQueue.push(queuedCallback);
                    },
                    reject,
                    resource,
                    signal,
                    timeout,
                    unregister: queuedCallback => {
                        lock.upgradableLockQueue.splice(lock.upgradableLockQueue.indexOf(queuedCallback), 1);
                    }
                });
            } else {
                resolve(this._grantUpgradableLock({
                    id,
                    lock,
                    resource
                }));
            }
        }

        return promise;
    },
    _createLock () {
        return {
            exclusiveLockId: null,
            exclusiveLockQueue: [],
            sharedLockIdSet: new Set(),
            sharedLockQueue: [],
            upgradableLockId: null,
            upgradableLockQueue: [],
            upgradeCallbackFunction: null,
            upgradeCancelFunction: null
        };
    },
    _createPendingRequest ({
        grant,
        lock,
        mode,
        register,
        reject,
        resource,
        signal,
        timeout,
        unregister
    }) {
        let cancelFunction = null,
            queuedCallback = null;

        const cancel = _TimeoutCancel({
            details: {
                mode,
                resource
            },
            onCancel: ({
                error
            }) => {
                this._pendingCancelFunctionSet.delete(cancelFunction);
                unregister(queuedCallback);

                if (error) {
                    reject(error);
                }

                this._update({
                    lock,
                    resource
                });
            },
            subject: 'Lock request',
            timeout
        });

        cancelFunction = config => {
            cancel.cancel(config);
        };

        queuedCallback = () => {
            this._pendingCancelFunctionSet.delete(cancelFunction);
            cancel.complete();
            grant();
        };

        this._pendingCancelFunctionSet.add(cancelFunction);
        register(queuedCallback, cancelFunction);

        if (signal) {
            cancel.cancel({
                signal
            });
        }

        return cancelFunction;
    },
    _grantUpgradableLock ({
        id,
        lock,
        resource
    }) {
        lock.upgradableLockId = id;

        const downgrade = () => {
                if (lock.exclusiveLockId === id) {
                    lock.exclusiveLockId = null;

                    this._update({
                        lock,
                        resource
                    });
                }
            },
            unlock = () => {
                if (lock.upgradableLockId === id) {
                    if (lock.exclusiveLockId === id) {
                        lock.exclusiveLockId = null;
                    }

                    if (lock.upgradeCancelFunction) {
                        lock.upgradeCancelFunction({
                            reason: _Error({
                                details: {
                                    mode: 'upgraded',
                                    resource
                                },
                                message: 'The upgradable lock was unlocked before the upgrade was granted',
                                name: 'UpgradeError'
                            })
                        });
                    }

                    lock.upgradableLockId = null;
                    lock.upgradeCallbackFunction = null;

                    this._update({
                        lock,
                        resource
                    });
                }
            };

        return {
            mode: 'upgradable',
            tryUpgrade: () => {
                if (lock.upgradableLockId !== id || lock.exclusiveLockId === id || lock.upgradeCallbackFunction || lock.sharedLockIdSet.size) {
                    return null;
                }

                lock.exclusiveLockId = id;

                return {
                    downgrade,
                    mode: 'upgraded',
                    [Symbol.dispose]: downgrade
                };
            },
            unlock,
            upgrade: ({
                signal,
                timeout
            } = {}) => {
                const {
                    promise,
                    reject,
                    resolve
                } = Promise.withResolvers();

                promise.cancel = _noop;
                promise.mode = 'upgraded';

                if (signal?.aborted) {
                    reject(_Error({
                        details: {
                            mode: 'upgraded',
                            resource
                        },
                        error: signal.reason,
                        message: 'Lock request aborted',
                        name: 'AbortError'
                    }));

                    return promise;
                }

                if (lock.upgradableLockId !== id) {
                    reject(_Error({
                        details: {
                            mode: 'upgraded',
                            resource
                        },
                        message: 'Cannot upgrade a lock that is no longer held',
                        name: 'UpgradeError'
                    }));

                    return promise;
                }

                if (lock.exclusiveLockId === id) {
                    reject(_Error({
                        details: {
                            mode: 'upgraded',
                            resource
                        },
                        message: 'The lock has already been upgraded',
                        name: 'UpgradeError'
                    }));

                    return promise;
                }

                if (lock.upgradeCallbackFunction) {
                    reject(_Error({
                        details: {
                            mode: 'upgraded',
                            resource
                        },
                        message: 'An upgrade has already been requested',
                        name: 'UpgradeError'
                    }));

                    return promise;
                }

                if (lock.sharedLockIdSet.size) {
                    promise.cancel = this._createPendingRequest({
                        grant: () => {
                            lock.upgradeCallbackFunction = null;
                            lock.upgradeCancelFunction = null;
                            lock.exclusiveLockId = id;

                            resolve({
                                downgrade,
                                mode: 'upgraded',
                                [Symbol.dispose]: downgrade
                            });
                        },
                        lock,
                        mode: 'upgraded',
                        register: (queuedCallback, cancel) => {
                            lock.upgradeCallbackFunction = queuedCallback;
                            lock.upgradeCancelFunction = cancel;
                        },
                        reject,
                        resource,
                        signal,
                        timeout,
                        unregister: () => {
                            lock.upgradeCallbackFunction = null;
                            lock.upgradeCancelFunction = null;
                        }
                    });
                } else {
                    lock.exclusiveLockId = id;

                    resolve({
                        downgrade,
                        mode: 'upgraded',
                        [Symbol.dispose]: downgrade
                    });
                }

                return promise;
            },
            [Symbol.dispose]: unlock
        };
    },
    _init () {
        this._lockByResourceMap = new Map();
        this._pendingCancelFunctionSet = new Set();
        this._signalListenerMap = null;

        return this;
    },
    _update ({
        lock,
        resource
    }) {
        if (lock.exclusiveLockId) {
            return;
        }

        if (!lock.sharedLockIdSet.size) {
            if (lock.upgradableLockId) {
                if (lock.upgradeCallbackFunction) {
                    lock.upgradeCallbackFunction();
                    return;
                }
            } else if (lock.exclusiveLockQueue.length) {
                lock.exclusiveLockQueue.shift()();
                return;
            }
        }

        if (lock.exclusiveLockQueue.length) {
            return;
        }

        while (lock.sharedLockQueue.length) {
            lock.sharedLockQueue.shift()();
        }

        if (lock.upgradableLockId) {
            return;
        }

        if (lock.upgradableLockQueue.length) {
            lock.upgradableLockQueue.shift()();
            return;
        }

        if (!lock.sharedLockIdSet.size && !lock.upgradableLockQueue.length) {
            this._lockByResourceMap.delete(resource);
        }
    },
    [Symbol.dispose] () {
        this.cancelAll({
            reason: _Error({
                message: 'Mutex disposed',
                name: 'DisposedError'
            })
        });
    }
}, {
    _init () {
        const staticInstance = this();

        this.cancelAll = staticInstance.cancelAll.bind(staticInstance);
        this.exclusive = staticInstance.exclusive.bind(staticInstance);
        this.shared = staticInstance.shared.bind(staticInstance);
        this.tryExclusive = staticInstance.tryExclusive.bind(staticInstance);
        this.tryShared = staticInstance.tryShared.bind(staticInstance);
        this.tryUpgradable = staticInstance.tryUpgradable.bind(staticInstance);
        this.upgradable = staticInstance.upgradable.bind(staticInstance);

        return this;
    }
});
