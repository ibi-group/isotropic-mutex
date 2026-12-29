import _chai from 'isotropic-dev-dependencies/lib/chai.js';
import _Error from 'isotropic-error';
import _events from 'node:events';
import _later from 'isotropic-later';
import _Mutex from '../lib/mutex.js';
import _test from 'node:test';

_test.describe('mutex', () => {
    _test.it('should construct mutex objects', () => {
        _chai.expect(_Mutex).to.be.a('function');
        _chai.expect(_Mutex).to.have.property('name').that.equals('Mutex');

        const mutex = new _Mutex();

        _chai.expect(mutex).to.be.a('Mutex');
        _chai.expect(mutex).to.be.an.instanceOf(_Mutex);
        _chai.expect(mutex).to.have.property('exclusive').that.is.a('function');
        _chai.expect(mutex).to.have.property('shared').that.is.a('function');
        _chai.expect(mutex).to.have.property('tryExclusive').that.is.a('function');
        _chai.expect(mutex).to.have.property('tryShared').that.is.a('function');
        _chai.expect(mutex).to.have.property('tryUpgradable').that.is.a('function');
        _chai.expect(mutex).to.have.property('upgradable').that.is.a('function');
    });

    _test.it('should be a mutex object factory', () => {
        const mutex = _Mutex();

        _chai.expect(mutex).to.be.an.instanceOf(_Mutex);
        _chai.expect(mutex).to.have.property('exclusive').that.is.a('function');
        _chai.expect(mutex).to.have.property('shared').that.is.a('function');
        _chai.expect(mutex).to.have.property('tryExclusive').that.is.a('function');
        _chai.expect(mutex).to.have.property('tryShared').that.is.a('function');
        _chai.expect(mutex).to.have.property('tryUpgradable').that.is.a('function');
        _chai.expect(mutex).to.have.property('upgradable').that.is.a('function');
    });

    _test.it('should allow exclusive access to a resource', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request exclusive lock on \'resource\'');
        _Mutex.exclusive({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`C: Obtain ${mode} lock on 'resource'`);

            log.push('D: Request exclusive lock on \'resource\'');
            _Mutex.exclusive({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`I: Obtain ${mode} lock on 'resource'`);

                log.push('J: Unlock \'resource\'');
                unlock();
            });

            log.push('E: Unlock \'resource\'');
            unlock();
        });

        log.push('B: Request exclusive lock on \'resource\'');
        _Mutex.exclusive({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`F: Obtain ${mode} lock on 'resource'`);

            log.push('G: Request exclusive lock on \'resource\'');
            _Mutex.exclusive({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`K: Obtain ${mode} lock on 'resource'`);

                log.push('L: Unlock \'resource\'');
                unlock();

                _chai.expect(log).to.deep.equal([
                    'A: Request exclusive lock on \'resource\'',
                    'B: Request exclusive lock on \'resource\'',
                    'C: Obtain exclusive lock on \'resource\'',
                    'D: Request exclusive lock on \'resource\'',
                    'E: Unlock \'resource\'',
                    'F: Obtain exclusive lock on \'resource\'',
                    'G: Request exclusive lock on \'resource\'',
                    'H: Unlock \'resource\'',
                    'I: Obtain exclusive lock on \'resource\'',
                    'J: Unlock \'resource\'',
                    'K: Obtain exclusive lock on \'resource\'',
                    'L: Unlock \'resource\''
                ]);

                callbackFunction();
            });

            log.push('H: Unlock \'resource\'');
            unlock();
        });
    });

    _test.it('should allow shared access to a resource', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [],
            unlocks = [];

        log.push('A: Request shared lock on \'resource\'');
        _Mutex.shared({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`C: Obtain ${mode} lock on 'resource'`);
            unlocks.push(unlock);

            log.push('D: Request shared lock on \'resource\'');
            _Mutex.shared({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`G: Obtain ${mode} lock on 'resource'`);
                unlocks.push(unlock);
            });
        });

        log.push('B: Request shared lock on \'resource\'');
        _Mutex.shared({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`E: Obtain ${mode} lock on 'resource'`);
            unlocks.push(unlock);

            log.push('F: Request shared lock on \'resource\'');
            _Mutex.shared({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`H: Obtain ${mode} lock on 'resource'`);
                unlocks.push(unlock);

                _chai.expect(unlocks.length).to.equal(4);

                unlocks.forEach(unlock => {
                    unlock();
                });

                _chai.expect(log).to.deep.equal([
                    'A: Request shared lock on \'resource\'',
                    'B: Request shared lock on \'resource\'',
                    'C: Obtain shared lock on \'resource\'',
                    'D: Request shared lock on \'resource\'',
                    'E: Obtain shared lock on \'resource\'',
                    'F: Request shared lock on \'resource\'',
                    'G: Obtain shared lock on \'resource\'',
                    'H: Obtain shared lock on \'resource\''
                ]);

                callbackFunction();
            });
        });
    });

    _test.it('should allow upgradable access to a resource', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request upgradable lock on \'resource\'');
        _Mutex.upgradable({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`C: Obtain ${mode} lock on 'resource'`);

            log.push('D: Request upgradable lock on \'resource\'');
            _Mutex.upgradable({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`I: Obtain ${mode} lock on 'resource'`);

                log.push('J: Unlock \'resource\'');
                unlock();
            });

            log.push('E: Unlock \'resource\'');
            unlock();
        });

        log.push('B: Request upgradable lock on \'resource\'');
        _Mutex.upgradable({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`F: Obtain ${mode} lock on 'resource'`);

            log.push('G: Request upgradable lock on \'resource\'');
            _Mutex.upgradable({
                resource: 'resource'
            }).then(({
                mode,
                unlock,
                upgrade
            }) => {
                log.push(`K: Obtain ${mode} lock on 'resource'`);

                log.push('L: Request upgraded lock on \'resource\'');
                upgrade().then(({
                    downgrade,
                    mode
                }) => {
                    log.push(`M: Obtain ${mode} lock on 'resource'`);

                    log.push('N: Downgrade lock on \'resource\'');
                    downgrade();

                    log.push('O: Unlock \'resource\'');
                    unlock();

                    _chai.expect(log).to.deep.equal([
                        'A: Request upgradable lock on \'resource\'',
                        'B: Request upgradable lock on \'resource\'',
                        'C: Obtain upgradable lock on \'resource\'',
                        'D: Request upgradable lock on \'resource\'',
                        'E: Unlock \'resource\'',
                        'F: Obtain upgradable lock on \'resource\'',
                        'G: Request upgradable lock on \'resource\'',
                        'H: Unlock \'resource\'',
                        'I: Obtain upgradable lock on \'resource\'',
                        'J: Unlock \'resource\'',
                        'K: Obtain upgradable lock on \'resource\'',
                        'L: Request upgraded lock on \'resource\'',
                        'M: Obtain upgraded lock on \'resource\'',
                        'N: Downgrade lock on \'resource\'',
                        'O: Unlock \'resource\''
                    ]);

                    callbackFunction();
                });
            });

            log.push('H: Unlock \'resource\'');
            unlock();
        });
    });

    _test.it('should not allow shared access to a resource while exclusive access has been granted', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request exclusive lock on \'resource\'');
        _Mutex.exclusive({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`C: Obtain ${mode} lock on 'resource'`);

            log.push('D: Unlock \'resource\'');
            unlock();
        });

        log.push('B: Request shared lock on \'resource\'');
        _Mutex.shared({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`E: Obtain ${mode} lock on 'resource'`);

            log.push('F: Unlock \'resource\'');
            unlock();

            _chai.expect(log).to.deep.equal([
                'A: Request exclusive lock on \'resource\'',
                'B: Request shared lock on \'resource\'',
                'C: Obtain exclusive lock on \'resource\'',
                'D: Unlock \'resource\'',
                'E: Obtain shared lock on \'resource\'',
                'F: Unlock \'resource\''
            ]);

            callbackFunction();
        });
    });

    _test.it('should not allow upgradable access to a resource while exclusive access has been granted', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request exclusive lock on \'resource\'');
        _Mutex.exclusive({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`C: Obtain ${mode} lock on 'resource'`);

            log.push('D: Unlock \'resource\'');
            unlock();
        });

        log.push('B: Request upgradable lock on \'resource\'');
        _Mutex.upgradable({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`E: Obtain ${mode} lock on 'resource'`);

            log.push('F: Unlock \'resource\'');
            unlock();

            _chai.expect(log).to.deep.equal([
                'A: Request exclusive lock on \'resource\'',
                'B: Request upgradable lock on \'resource\'',
                'C: Obtain exclusive lock on \'resource\'',
                'D: Unlock \'resource\'',
                'E: Obtain upgradable lock on \'resource\'',
                'F: Unlock \'resource\''
            ]);

            callbackFunction();
        });
    });

    _test.it('should not allow exclusive access to a resource while shared access has been granted', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request shared lock on \'resource\'');
        _Mutex.shared({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`C: Obtain ${mode} lock on 'resource'`);

            log.push('D: Unlock \'resource\'');
            unlock();
        });

        log.push('B: Request exclusive lock on \'resource\'');
        _Mutex.exclusive({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`E: Obtain ${mode} lock on 'resource'`);

            log.push('F: Unlock \'resource\'');
            unlock();

            _chai.expect(log).to.deep.equal([
                'A: Request shared lock on \'resource\'',
                'B: Request exclusive lock on \'resource\'',
                'C: Obtain shared lock on \'resource\'',
                'D: Unlock \'resource\'',
                'E: Obtain exclusive lock on \'resource\'',
                'F: Unlock \'resource\''
            ]);

            callbackFunction();
        });
    });

    _test.it('should allow upgradable access to a resource while shared access has been granted', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [],
            unlocks = [];

        log.push('A: Request shared lock on \'resource\'');
        _Mutex.shared({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`C: Obtain ${mode} lock on 'resource'`);
            unlocks.push(unlock);
        });

        log.push('B: Request upgradable lock on \'resource\'');
        _Mutex.upgradable({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`D: Obtain ${mode} lock on 'resource'`);
            unlocks.push(unlock);

            _chai.expect(unlocks.length).to.equal(2);

            unlocks.forEach(unlock => {
                unlock();
            });

            _chai.expect(log).to.deep.equal([
                'A: Request shared lock on \'resource\'',
                'B: Request upgradable lock on \'resource\'',
                'C: Obtain shared lock on \'resource\'',
                'D: Obtain upgradable lock on \'resource\''
            ]);

            callbackFunction();
        });
    });

    _test.it('should not allow upgraded access to a resource while shared access has been granted', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request shared lock on \'resource\'');
        _Mutex.shared({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Request upgradable lock on \'resource\'');
            _Mutex.upgradable({
                resource: 'resource'
            }).then(({
                mode,
                unlock,
                upgrade
            }) => {
                log.push(`D: Obtain ${mode} lock on 'resource'`);

                log.push('E: Request upgraded lock on \'resource\'');
                upgrade().then(({
                    mode
                }) => {
                    log.push(`G: Obtain ${mode} lock on 'resource'`);

                    log.push('H: Unlock \'resource\'');
                    unlock();

                    _chai.expect(log).to.deep.equal([
                        'A: Request shared lock on \'resource\'',
                        'B: Obtain shared lock on \'resource\'',
                        'C: Request upgradable lock on \'resource\'',
                        'D: Obtain upgradable lock on \'resource\'',
                        'E: Request upgraded lock on \'resource\'',
                        'F: Unlock \'resource\'',
                        'G: Obtain upgraded lock on \'resource\'',
                        'H: Unlock \'resource\''
                    ]);

                    callbackFunction();
                });
            });

            _later(55, () => {
                log.push('F: Unlock \'resource\'');
                unlock();
            });
        });
    });

    _test.it('should not allow exclusive access to a resource while upgradable access has been granted', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request upgradable lock on \'resource\'');
        _Mutex.upgradable({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`C: Obtain ${mode} lock on 'resource'`);

            log.push('D: Unlock \'resource\'');
            unlock();
        });

        log.push('B: Request exclusive lock on \'resource\'');
        _Mutex.exclusive({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`E: Obtain ${mode} lock on 'resource'`);

            log.push('F: Unlock \'resource\'');
            unlock();

            _chai.expect(log).to.deep.equal([
                'A: Request upgradable lock on \'resource\'',
                'B: Request exclusive lock on \'resource\'',
                'C: Obtain upgradable lock on \'resource\'',
                'D: Unlock \'resource\'',
                'E: Obtain exclusive lock on \'resource\'',
                'F: Unlock \'resource\''
            ]);

            callbackFunction();
        });
    });

    _test.it('should allow shared access to a resource while upgradable access has been granted', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [],
            unlocks = [];

        log.push('A: Request upgradable lock on \'resource\'');
        _Mutex.upgradable({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`C: Obtain ${mode} lock on 'resource'`);
            unlocks.push(unlock);
        });

        log.push('B: Request shared lock on \'resource\'');
        _Mutex.shared({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`D: Obtain ${mode} lock on 'resource'`);
            unlocks.push(unlock);

            _chai.expect(unlocks.length).to.equal(2);

            unlocks.forEach(unlock => {
                unlock();
            });

            _chai.expect(log).to.deep.equal([
                'A: Request upgradable lock on \'resource\'',
                'B: Request shared lock on \'resource\'',
                'C: Obtain upgradable lock on \'resource\'',
                'D: Obtain shared lock on \'resource\''
            ]);

            callbackFunction();
        });
    });

    _test.it('should not allow shared access to a resource while upgraded access has been granted', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request upgradable lock on \'resource\'');
        _Mutex.upgradable({
            resource: 'resource'
        }).then(({
            mode,
            unlock,
            upgrade
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Request upgraded lock on \'resource\'');
            upgrade().then(({
                mode
            }) => {
                log.push(`E: Obtain ${mode} lock on 'resource'`);

                log.push('F: Unlock \'resource\'');
                unlock();
            });

            log.push('D: Request shared lock on \'resource\'');
            _Mutex.shared({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`G: Obtain ${mode} lock on 'resource'`);

                log.push('H: Unlock \'resource\'');
                unlock();

                _chai.expect(log).to.deep.equal([
                    'A: Request upgradable lock on \'resource\'',
                    'B: Obtain upgradable lock on \'resource\'',
                    'C: Request upgraded lock on \'resource\'',
                    'D: Request shared lock on \'resource\'',
                    'E: Obtain upgraded lock on \'resource\'',
                    'F: Unlock \'resource\'',
                    'G: Obtain shared lock on \'resource\'',
                    'H: Unlock \'resource\''
                ]);

                callbackFunction();
            });
        });
    });

    _test.it('should not allow shared access to a resource while exclusive access has been requested', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request shared lock on \'resource\'');
        _Mutex.shared({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Request exclusive lock on \'resource\'');
            _Mutex.exclusive({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`F: Obtain ${mode} lock on 'resource'`);

                log.push('G: Unlock \'resource\'');
                unlock();
            });

            log.push('D: Request shared lock on \'resource\'');
            _Mutex.shared({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`H: Obtain ${mode} lock on 'resource'`);

                log.push('I: Unlock \'resource\'');
                unlock();

                _chai.expect(log).to.deep.equal([
                    'A: Request shared lock on \'resource\'',
                    'B: Obtain shared lock on \'resource\'',
                    'C: Request exclusive lock on \'resource\'',
                    'D: Request shared lock on \'resource\'',
                    'E: Unlock \'resource\'',
                    'F: Obtain exclusive lock on \'resource\'',
                    'G: Unlock \'resource\'',
                    'H: Obtain shared lock on \'resource\'',
                    'I: Unlock \'resource\''
                ]);

                callbackFunction();
            });

            _later(55, () => {
                log.push('E: Unlock \'resource\'');
                unlock();
            });
        });
    });

    _test.it('should not allow upgradable access to a resource while exclusive access has been requested', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request shared lock on \'resource\'');
        _Mutex.shared({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Request exclusive lock on \'resource\'');
            _Mutex.exclusive({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`F: Obtain ${mode} lock on 'resource'`);

                log.push('G: Unlock \'resource\'');
                unlock();
            });

            log.push('D: Request upgradable lock on \'resource\'');
            _Mutex.upgradable({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`H: Obtain ${mode} lock on 'resource'`);

                log.push('I: Unlock \'resource\'');
                unlock();

                _chai.expect(log).to.deep.equal([
                    'A: Request shared lock on \'resource\'',
                    'B: Obtain shared lock on \'resource\'',
                    'C: Request exclusive lock on \'resource\'',
                    'D: Request upgradable lock on \'resource\'',
                    'E: Unlock \'resource\'',
                    'F: Obtain exclusive lock on \'resource\'',
                    'G: Unlock \'resource\'',
                    'H: Obtain upgradable lock on \'resource\'',
                    'I: Unlock \'resource\''
                ]);

                callbackFunction();
            });

            _later(55, () => {
                log.push('E: Unlock \'resource\'');
                unlock();
            });
        });
    });

    _test.it('should not allow shared access to a resource while upgraded access has been requested', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request shared lock on \'resource\'');
        _Mutex.shared({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Request upgradable lock on \'resource\'');
            _Mutex.upgradable({
                resource: 'resource'
            }).then(({
                mode,
                unlock,
                upgrade
            }) => {
                log.push(`D: Obtain ${mode} lock on 'resource'`);

                log.push('E: Request upgraded lock on \'resource\'');
                upgrade().then(({
                    mode
                }) => {
                    log.push(`H: Obtain ${mode} lock on 'resource'`);

                    log.push('I: Unlock \'resource\'');
                    unlock();
                });

                log.push('F: Request shared lock on \'resource\'');
                _Mutex.shared({
                    resource: 'resource'
                }).then(({
                    mode,
                    unlock
                }) => {
                    log.push(`J: Obtain ${mode} lock on 'resource'`);

                    log.push('K: Unlock \'resource\'');
                    unlock();

                    _chai.expect(log).to.deep.equal([
                        'A: Request shared lock on \'resource\'',
                        'B: Obtain shared lock on \'resource\'',
                        'C: Request upgradable lock on \'resource\'',
                        'D: Obtain upgradable lock on \'resource\'',
                        'E: Request upgraded lock on \'resource\'',
                        'F: Request shared lock on \'resource\'',
                        'G: Unlock \'resource\'',
                        'H: Obtain upgraded lock on \'resource\'',
                        'I: Unlock \'resource\'',
                        'J: Obtain shared lock on \'resource\'',
                        'K: Unlock \'resource\''
                    ]);

                    callbackFunction();
                });
            });

            _later(55, () => {
                log.push('G: Unlock \'resource\'');
                unlock();
            });
        });
    });

    _test.it('should ignore when an exclusive lock is unlocked more than once', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request exclusive lock on \'resource\'');
        _Mutex.exclusive({
            resource: 'resource'
        }).then(({
            mode,
            unlock: firstUnlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Request exclusive lock on \'resource\'');
            _Mutex.exclusive({
                resource: 'resource'
            }).then(({
                mode,
                unlock: secondUnlock
            }) => {
                log.push(`F: Obtain ${mode} lock on 'resource'`);

                log.push('G: Unlock \'resource\'');
                firstUnlock();

                _later(55, () => {
                    log.push('H: Unlock \'resource\'');
                    secondUnlock();
                });
            });

            log.push('D: Request exclusive lock on \'resource\'');
            _Mutex.exclusive({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`I: Obtain ${mode} lock on 'resource'`);

                log.push('J: Unlock \'resource\'');
                unlock();

                _chai.expect(log).to.deep.equal([
                    'A: Request exclusive lock on \'resource\'',
                    'B: Obtain exclusive lock on \'resource\'',
                    'C: Request exclusive lock on \'resource\'',
                    'D: Request exclusive lock on \'resource\'',
                    'E: Unlock \'resource\'',
                    'F: Obtain exclusive lock on \'resource\'',
                    'G: Unlock \'resource\'',
                    'H: Unlock \'resource\'',
                    'I: Obtain exclusive lock on \'resource\'',
                    'J: Unlock \'resource\''
                ]);

                callbackFunction();
            });

            log.push('E: Unlock \'resource\'');
            firstUnlock();
        });
    });

    _test.it('should ignore when a shared lock is unlocked more than once', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request shared lock on \'resource\'');
        _Mutex.shared({
            resource: 'resource'
        }).then(({
            mode,
            unlock: firstUnlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Request exclusive lock on \'resource\'');
            _Mutex.exclusive({
                resource: 'resource'
            }).then(({
                mode,
                unlock: secondUnlock
            }) => {
                log.push(`F: Obtain ${mode} lock on 'resource'`);

                log.push('G: Unlock \'resource\'');
                firstUnlock();

                _later(55, () => {
                    log.push('H: Unlock \'resource\'');
                    secondUnlock();
                });
            });

            log.push('D: Request exclusive lock on \'resource\'');
            _Mutex.exclusive({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`I: Obtain ${mode} lock on 'resource'`);

                log.push('J: Unlock \'resource\'');
                unlock();

                _chai.expect(log).to.deep.equal([
                    'A: Request shared lock on \'resource\'',
                    'B: Obtain shared lock on \'resource\'',
                    'C: Request exclusive lock on \'resource\'',
                    'D: Request exclusive lock on \'resource\'',
                    'E: Unlock \'resource\'',
                    'F: Obtain exclusive lock on \'resource\'',
                    'G: Unlock \'resource\'',
                    'H: Unlock \'resource\'',
                    'I: Obtain exclusive lock on \'resource\'',
                    'J: Unlock \'resource\''
                ]);

                callbackFunction();
            });

            log.push('E: Unlock \'resource\'');
            firstUnlock();
        });
    });

    _test.it('should ignore when an upgradable lock is unlocked more than once', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request upgradable lock on \'resource\'');
        _Mutex.upgradable({
            resource: 'resource'
        }).then(({
            mode,
            unlock: firstUnlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Request exclusive lock on \'resource\'');
            _Mutex.exclusive({
                resource: 'resource'
            }).then(({
                mode,
                unlock: secondUnlock
            }) => {
                log.push(`F: Obtain ${mode} lock on 'resource'`);

                log.push('G: Unlock \'resource\'');
                firstUnlock();

                _later(55, () => {
                    log.push('H: Unlock \'resource\'');
                    secondUnlock();
                });
            });

            log.push('D: Request exclusive lock on \'resource\'');
            _Mutex.exclusive({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`I: Obtain ${mode} lock on 'resource'`);

                log.push('J: Unlock \'resource\'');
                unlock();

                _chai.expect(log).to.deep.equal([
                    'A: Request upgradable lock on \'resource\'',
                    'B: Obtain upgradable lock on \'resource\'',
                    'C: Request exclusive lock on \'resource\'',
                    'D: Request exclusive lock on \'resource\'',
                    'E: Unlock \'resource\'',
                    'F: Obtain exclusive lock on \'resource\'',
                    'G: Unlock \'resource\'',
                    'H: Unlock \'resource\'',
                    'I: Obtain exclusive lock on \'resource\'',
                    'J: Unlock \'resource\''
                ]);

                callbackFunction();
            });

            log.push('E: Unlock \'resource\'');
            firstUnlock();
        });
    });

    _test.it('should allow an exclusive access request to be canceled', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [],
            unlocks = [];

        log.push('A: Request shared lock on \'resource\'');
        _Mutex.shared({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);
            unlocks.push(unlock);

            log.push('C: Request exclusive lock on \'resource\'');
            const promise = _Mutex.exclusive({
                resource: 'resource'
            });

            _chai.expect(promise).to.be.a('promise');
            _chai.expect(promise).to.have.property('cancel').that.is.a('function');
            _chai.expect(promise).to.have.property('mode').that.equals('exclusive');

            promise.catch(error => {
                log.push('F: Exclusive lock promise rejected');
                _chai.expect(error).to.be.an.instanceof(_Error);
            });

            log.push('D: Request shared lock on \'resource\'');
            _Mutex.shared({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`G: Obtain ${mode} lock on 'resource'`);
                unlocks.push(unlock);

                _chai.expect(unlocks.length).to.equal(2);

                unlocks.forEach(unlock => {
                    unlock();
                });

                _chai.expect(log).to.deep.equal([
                    'A: Request shared lock on \'resource\'',
                    'B: Obtain shared lock on \'resource\'',
                    'C: Request exclusive lock on \'resource\'',
                    'D: Request shared lock on \'resource\'',
                    'E: Cancel exclusive lock request',
                    'F: Exclusive lock promise rejected',
                    'G: Obtain shared lock on \'resource\''
                ]);

                callbackFunction();
            });

            _later(55, () => {
                log.push('E: Cancel exclusive lock request');
                promise.cancel();
            });
        });
    });

    _test.it('should allow a shared access request to be canceled', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request exclusive lock on \'resource\'');
        _Mutex.exclusive({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Request shared lock on \'resource\'');
            const promise = _Mutex.shared({
                resource: 'resource'
            });

            _chai.expect(promise).to.be.a('promise');
            _chai.expect(promise).to.have.property('cancel').that.is.a('function');
            _chai.expect(promise).to.have.property('mode').that.equals('shared');

            promise.catch(error => {
                log.push('F: Shared lock promise rejected');
                _chai.expect(error).to.be.an.instanceof(_Error);

                log.push('G: Unlock \'resource\'');
                unlock();
            });

            log.push('D: Request exclusive lock on \'resource\'');
            _Mutex.exclusive({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`H: Obtain ${mode} lock on 'resource'`);

                log.push('I: Unlock \'resource\'');
                unlock();

                _chai.expect(log).to.deep.equal([
                    'A: Request exclusive lock on \'resource\'',
                    'B: Obtain exclusive lock on \'resource\'',
                    'C: Request shared lock on \'resource\'',
                    'D: Request exclusive lock on \'resource\'',
                    'E: Cancel shared lock request',
                    'F: Shared lock promise rejected',
                    'G: Unlock \'resource\'',
                    'H: Obtain exclusive lock on \'resource\'',
                    'I: Unlock \'resource\''
                ]);

                callbackFunction();
            });

            _later(55, () => {
                log.push('E: Cancel shared lock request');
                promise.cancel();
            });
        });
    });

    _test.it('should allow an upgradable access request to be canceled', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request exclusive lock on \'resource\'');
        _Mutex.exclusive({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Request upgradable lock on \'resource\'');
            const promise = _Mutex.upgradable({
                resource: 'resource'
            });

            _chai.expect(promise).to.be.a('promise');
            _chai.expect(promise).to.have.property('cancel').that.is.a('function');
            _chai.expect(promise).to.have.property('mode').that.equals('upgradable');

            promise.catch(error => {
                log.push('F: Upgradable lock promise rejected');
                _chai.expect(error).to.be.an.instanceof(_Error);

                log.push('G: Unlock \'resource\'');
                unlock();
            });

            log.push('D: Request exclusive lock on \'resource\'');
            _Mutex.exclusive({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`H: Obtain ${mode} lock on 'resource'`);

                log.push('I: Unlock \'resource\'');
                unlock();

                _chai.expect(log).to.deep.equal([
                    'A: Request exclusive lock on \'resource\'',
                    'B: Obtain exclusive lock on \'resource\'',
                    'C: Request upgradable lock on \'resource\'',
                    'D: Request exclusive lock on \'resource\'',
                    'E: Cancel upgradable lock request',
                    'F: Upgradable lock promise rejected',
                    'G: Unlock \'resource\'',
                    'H: Obtain exclusive lock on \'resource\'',
                    'I: Unlock \'resource\''
                ]);

                callbackFunction();
            });

            _later(55, () => {
                log.push('E: Cancel upgradable lock request');
                promise.cancel();
            });
        });
    });

    _test.it('should allow an upgraded access request to be canceled', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [],
            unlocks = [];

        log.push('A: Request shared lock on \'resource\'');
        _Mutex.shared({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);
            unlocks.push(unlock);

            log.push('C: Request upgradable lock on \'resource\'');
            _Mutex.upgradable({
                resource: 'resource'
            }).then(({
                mode,
                unlock,
                upgrade
            }) => {
                log.push(`D: Obtain ${mode} lock on 'resource'`);
                unlocks.push(unlock);

                log.push('E: Request upgraded lock on \'resource\'');
                const promise = upgrade();

                _chai.expect(promise).to.be.a('promise');
                _chai.expect(promise).to.have.property('cancel').that.is.a('function');
                _chai.expect(promise).to.have.property('mode').that.equals('upgraded');

                promise.catch(error => {
                    log.push('H: Upgraded lock promise rejected');
                    _chai.expect(error).to.be.an.instanceof(_Error);
                });

                log.push('F: Request shared lock on \'resource\'');
                _Mutex.shared({
                    resource: 'resource'
                }).then(({
                    mode,
                    unlock
                }) => {
                    log.push(`I: Obtain ${mode} lock on 'resource'`);
                    unlocks.push(unlock);

                    _chai.expect(unlocks.length).to.equal(3);

                    unlocks.forEach(unlock => {
                        unlock();
                    });

                    _chai.expect(log).to.deep.equal([
                        'A: Request shared lock on \'resource\'',
                        'B: Obtain shared lock on \'resource\'',
                        'C: Request upgradable lock on \'resource\'',
                        'D: Obtain upgradable lock on \'resource\'',
                        'E: Request upgraded lock on \'resource\'',
                        'F: Request shared lock on \'resource\'',
                        'G: Cancel upgraded lock request',
                        'H: Upgraded lock promise rejected',
                        'I: Obtain shared lock on \'resource\''
                    ]);

                    callbackFunction();
                });

                _later(55, () => {
                    log.push('G: Cancel upgraded lock request');
                    promise.cancel();
                });
            });
        });
    });

    _test.it('should ignore when an exclusive access request is canceled after it is granted', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [
                'A: Request exclusive lock on \'resource\''
            ],
            promise = _Mutex.exclusive({
                resource: 'resource'
            });

        promise.then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Cancel exclusive lock request');
            promise.cancel();

            log.push('D: Unlock \'resource\'');
            unlock();

            _chai.expect(log).to.deep.equal([
                'A: Request exclusive lock on \'resource\'',
                'B: Obtain exclusive lock on \'resource\'',
                'C: Cancel exclusive lock request',
                'D: Unlock \'resource\''
            ]);

            callbackFunction();
        });
    });

    _test.it('should ignore when a shared access request is canceled after it is granted', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [
                'A: Request shared lock on \'resource\''
            ],
            promise = _Mutex.shared({
                resource: 'resource'
            });

        promise.then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Cancel shared lock request');
            promise.cancel();

            log.push('D: Unlock \'resource\'');
            unlock();

            _chai.expect(log).to.deep.equal([
                'A: Request shared lock on \'resource\'',
                'B: Obtain shared lock on \'resource\'',
                'C: Cancel shared lock request',
                'D: Unlock \'resource\''
            ]);

            callbackFunction();
        });
    });

    _test.it('should ignore when an upgradable access request is canceled after it is granted', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [
                'A: Request upgradable lock on \'resource\''
            ],
            promise = _Mutex.upgradable({
                resource: 'resource'
            });

        promise.then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Cancel upgradable lock request');
            promise.cancel();

            log.push('D: Unlock \'resource\'');
            unlock();

            _chai.expect(log).to.deep.equal([
                'A: Request upgradable lock on \'resource\'',
                'B: Obtain upgradable lock on \'resource\'',
                'C: Cancel upgradable lock request',
                'D: Unlock \'resource\''
            ]);

            callbackFunction();
        });
    });

    _test.it('should ignore when an upgraded access request is canceled after it is granted', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request upgradable lock on \'resource\'');
        _Mutex.upgradable({
            resource: 'resource'
        }).then(({
            mode,
            unlock,
            upgrade
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Request upgraded lock on \'resource\'');
            const promise = upgrade();

            promise.then(({
                mode
            }) => {
                log.push(`D: Obtain ${mode} lock on 'resource'`);

                log.push('E: Cancel upgraded lock request');
                promise.cancel();

                log.push('F: Unlock \'resource\'');
                unlock();

                _chai.expect(log).to.deep.equal([
                    'A: Request upgradable lock on \'resource\'',
                    'B: Obtain upgradable lock on \'resource\'',
                    'C: Request upgraded lock on \'resource\'',
                    'D: Obtain upgraded lock on \'resource\'',
                    'E: Cancel upgraded lock request',
                    'F: Unlock \'resource\''
                ]);

                callbackFunction();
            });
        });
    });

    _test.it('should ignore when an exclusive access request is canceled more than once', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [],
            unlocks = [];

        log.push('A: Request shared lock on \'resource\'');
        _Mutex.shared({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);
            unlocks.push(unlock);

            log.push('C: Request exclusive lock on \'resource\'');
            const promise = _Mutex.exclusive({
                resource: 'resource'
            });

            _chai.expect(promise).to.be.a('promise');
            _chai.expect(promise).to.have.property('cancel').that.is.a('function');
            _chai.expect(promise).to.have.property('mode').that.equals('exclusive');

            promise.catch(error => {
                log.push('F: Exclusive lock promise rejected');
                _chai.expect(error).to.be.an.instanceof(_Error);
            });

            log.push('D: Request shared lock on \'resource\'');
            _Mutex.shared({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`G: Obtain ${mode} lock on 'resource'`);
                unlocks.push(unlock);

                log.push('H: Cancel exclusive lock request');
                promise.cancel();

                _later(55, () => {
                    _chai.expect(unlocks.length).to.equal(2);

                    unlocks.forEach(unlock => {
                        unlock();
                    });

                    _chai.expect(log).to.deep.equal([
                        'A: Request shared lock on \'resource\'',
                        'B: Obtain shared lock on \'resource\'',
                        'C: Request exclusive lock on \'resource\'',
                        'D: Request shared lock on \'resource\'',
                        'E: Cancel exclusive lock request',
                        'F: Exclusive lock promise rejected',
                        'G: Obtain shared lock on \'resource\'',
                        'H: Cancel exclusive lock request'
                    ]);

                    callbackFunction();
                });
            });

            _later(55, () => {
                log.push('E: Cancel exclusive lock request');
                promise.cancel();
            });
        });
    });

    _test.it('should ignore when a shared access request is canceled more than once', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request exclusive lock on \'resource\'');
        _Mutex.exclusive({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Request shared lock on \'resource\'');
            const promise = _Mutex.shared({
                resource: 'resource'
            });

            _chai.expect(promise).to.be.a('promise');
            _chai.expect(promise).to.have.property('cancel').that.is.a('function');
            _chai.expect(promise).to.have.property('mode').that.equals('shared');

            promise.catch(error => {
                log.push('F: Shared lock promise rejected');
                _chai.expect(error).to.be.an.instanceof(_Error);

                log.push('G: Unlock \'resource\'');
                unlock();
            });

            log.push('D: Request exclusive lock on \'resource\'');
            _Mutex.exclusive({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`H: Obtain ${mode} lock on 'resource'`);

                log.push('I: Unlock \'resource\'');
                unlock();

                log.push('J: Cancel shared lock request');
                promise.cancel();

                _later(55, () => {
                    _chai.expect(log).to.deep.equal([
                        'A: Request exclusive lock on \'resource\'',
                        'B: Obtain exclusive lock on \'resource\'',
                        'C: Request shared lock on \'resource\'',
                        'D: Request exclusive lock on \'resource\'',
                        'E: Cancel shared lock request',
                        'F: Shared lock promise rejected',
                        'G: Unlock \'resource\'',
                        'H: Obtain exclusive lock on \'resource\'',
                        'I: Unlock \'resource\'',
                        'J: Cancel shared lock request'
                    ]);

                    callbackFunction();
                });
            });

            _later(55, () => {
                log.push('E: Cancel shared lock request');
                promise.cancel();
            });
        });
    });

    _test.it('should ignore when an upgradable access request is canceled more than once', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request exclusive lock on \'resource\'');
        _Mutex.exclusive({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Request upgradable lock on \'resource\'');
            const promise = _Mutex.upgradable({
                resource: 'resource'
            });

            _chai.expect(promise).to.be.a('promise');
            _chai.expect(promise).to.have.property('cancel').that.is.a('function');
            _chai.expect(promise).to.have.property('mode').that.equals('upgradable');

            promise.catch(error => {
                log.push('F: Upgradable lock promise rejected');
                _chai.expect(error).to.be.an.instanceof(_Error);

                log.push('G: Unlock \'resource\'');
                unlock();
            });

            log.push('D: Request exclusive lock on \'resource\'');
            _Mutex.exclusive({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`H: Obtain ${mode} lock on 'resource'`);

                log.push('I: Unlock \'resource\'');
                unlock();

                log.push('J: Cancel upgradable lock request');
                promise.cancel();

                _later(55, () => {
                    _chai.expect(log).to.deep.equal([
                        'A: Request exclusive lock on \'resource\'',
                        'B: Obtain exclusive lock on \'resource\'',
                        'C: Request upgradable lock on \'resource\'',
                        'D: Request exclusive lock on \'resource\'',
                        'E: Cancel upgradable lock request',
                        'F: Upgradable lock promise rejected',
                        'G: Unlock \'resource\'',
                        'H: Obtain exclusive lock on \'resource\'',
                        'I: Unlock \'resource\'',
                        'J: Cancel upgradable lock request'
                    ]);
                });

                callbackFunction();
            });

            _later(55, () => {
                log.push('E: Cancel upgradable lock request');
                promise.cancel();
            });
        });
    });

    _test.it('should ignore when an upgraded access request is canceled more than once', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [],
            unlocks = [];

        log.push('A: Request shared lock on \'resource\'');
        _Mutex.shared({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);
            unlocks.push(unlock);

            log.push('C: Request upgradable lock on \'resource\'');
            _Mutex.upgradable({
                resource: 'resource'
            }).then(({
                mode,
                unlock,
                upgrade
            }) => {
                log.push(`D: Obtain ${mode} lock on 'resource'`);
                unlocks.push(unlock);

                log.push('E: Request upgraded lock on \'resource\'');
                const promise = upgrade();

                _chai.expect(promise).to.be.a('promise');
                _chai.expect(promise).to.have.property('cancel').that.is.a('function');
                _chai.expect(promise).to.have.property('mode').that.equals('upgraded');

                promise.catch(error => {
                    log.push('H: Upgraded lock promise rejected');
                    _chai.expect(error).to.be.an.instanceof(_Error);
                });

                log.push('F: Request shared lock on \'resource\'');
                _Mutex.shared({
                    resource: 'resource'
                }).then(({
                    mode,
                    unlock
                }) => {
                    log.push(`I: Obtain ${mode} lock on 'resource'`);
                    unlocks.push(unlock);

                    log.push('J: Cancel upgraded lock request');
                    promise.cancel();

                    _later(55, () => {
                        _chai.expect(unlocks.length).to.equal(3);

                        unlocks.forEach(unlock => {
                            unlock();
                        });

                        _chai.expect(log).to.deep.equal([
                            'A: Request shared lock on \'resource\'',
                            'B: Obtain shared lock on \'resource\'',
                            'C: Request upgradable lock on \'resource\'',
                            'D: Obtain upgradable lock on \'resource\'',
                            'E: Request upgraded lock on \'resource\'',
                            'F: Request shared lock on \'resource\'',
                            'G: Cancel upgraded lock request',
                            'H: Upgraded lock promise rejected',
                            'I: Obtain shared lock on \'resource\'',
                            'J: Cancel upgraded lock request'
                        ]);

                        callbackFunction();
                    });
                });

                _later(55, () => {
                    log.push('G: Cancel upgraded lock request');
                    promise.cancel();
                });
            });
        });
    });

    _test.it('should allow an exclusive access request to time out', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [],
            unlocks = [];

        log.push('A: Request shared lock on \'resource\'');
        _Mutex.shared({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);
            unlocks.push(unlock);

            log.push('C: Request exclusive lock on \'resource\'');
            const promise = _Mutex.exclusive({
                resource: 'resource',
                timeout: 55
            });

            _chai.expect(promise).to.be.a('promise');
            _chai.expect(promise).to.have.property('cancel').that.is.a('function');
            _chai.expect(promise).to.have.property('mode').that.equals('exclusive');

            promise.catch(error => {
                log.push('E: Exclusive lock promise rejected');
                _chai.expect(error).to.be.an.instanceof(_Error);
            });

            log.push('D: Request shared lock on \'resource\'');
            _Mutex.shared({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`F: Obtain ${mode} lock on 'resource'`);
                unlocks.push(unlock);

                _chai.expect(unlocks.length).to.equal(2);

                unlocks.forEach(unlock => {
                    unlock();
                });

                _chai.expect(log).to.deep.equal([
                    'A: Request shared lock on \'resource\'',
                    'B: Obtain shared lock on \'resource\'',
                    'C: Request exclusive lock on \'resource\'',
                    'D: Request shared lock on \'resource\'',
                    'E: Exclusive lock promise rejected',
                    'F: Obtain shared lock on \'resource\''
                ]);

                callbackFunction();
            });
        });
    });

    _test.it('should allow a shared access request to time out', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request exclusive lock on \'resource\'');
        _Mutex.exclusive({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Request shared lock on \'resource\'');
            const promise = _Mutex.shared({
                resource: 'resource',
                timeout: 55
            });

            _chai.expect(promise).to.be.a('promise');
            _chai.expect(promise).to.have.property('cancel').that.is.a('function');
            _chai.expect(promise).to.have.property('mode').that.equals('shared');

            promise.catch(error => {
                log.push('E: Shared lock promise rejected');
                _chai.expect(error).to.be.an.instanceof(_Error);

                log.push('F: Unlock \'resource\'');
                unlock();
            });

            log.push('D: Request exclusive lock on \'resource\'');
            _Mutex.exclusive({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`G: Obtain ${mode} lock on 'resource'`);

                log.push('H: Unlock \'resource\'');
                unlock();

                _chai.expect(log).to.deep.equal([
                    'A: Request exclusive lock on \'resource\'',
                    'B: Obtain exclusive lock on \'resource\'',
                    'C: Request shared lock on \'resource\'',
                    'D: Request exclusive lock on \'resource\'',
                    'E: Shared lock promise rejected',
                    'F: Unlock \'resource\'',
                    'G: Obtain exclusive lock on \'resource\'',
                    'H: Unlock \'resource\''
                ]);

                callbackFunction();
            });
        });
    });

    _test.it('should allow an upgradable access request to time out', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request exclusive lock on \'resource\'');
        _Mutex.exclusive({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Request upgradable lock on \'resource\'');
            const promise = _Mutex.upgradable({
                resource: 'resource',
                timeout: 55
            });

            _chai.expect(promise).to.be.a('promise');
            _chai.expect(promise).to.have.property('cancel').that.is.a('function');
            _chai.expect(promise).to.have.property('mode').that.equals('upgradable');

            promise.catch(error => {
                log.push('E: Upgradable lock promise rejected');
                _chai.expect(error).to.be.an.instanceof(_Error);

                log.push('F: Unlock \'resource\'');
                unlock();
            });

            log.push('D: Request exclusive lock on \'resource\'');
            _Mutex.exclusive({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`G: Obtain ${mode} lock on 'resource'`);

                log.push('H: Unlock \'resource\'');
                unlock();

                _chai.expect(log).to.deep.equal([
                    'A: Request exclusive lock on \'resource\'',
                    'B: Obtain exclusive lock on \'resource\'',
                    'C: Request upgradable lock on \'resource\'',
                    'D: Request exclusive lock on \'resource\'',
                    'E: Upgradable lock promise rejected',
                    'F: Unlock \'resource\'',
                    'G: Obtain exclusive lock on \'resource\'',
                    'H: Unlock \'resource\''
                ]);

                callbackFunction();
            });
        });
    });

    _test.it('should allow an upgraded access request to time out', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [],
            unlocks = [];

        log.push('A: Request shared lock on \'resource\'');
        _Mutex.shared({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);
            unlocks.push(unlock);

            log.push('C: Request upgradable lock on \'resource\'');
            _Mutex.upgradable({
                resource: 'resource'
            }).then(({
                mode,
                unlock,
                upgrade
            }) => {
                log.push(`D: Obtain ${mode} lock on 'resource'`);
                unlocks.push(unlock);

                log.push('E: Request upgraded lock on \'resource\'');
                const promise = upgrade({
                    timeout: 55
                });

                _chai.expect(promise).to.be.a('promise');
                _chai.expect(promise).to.have.property('cancel').that.is.a('function');
                _chai.expect(promise).to.have.property('mode').that.equals('upgraded');

                promise.catch(error => {
                    log.push('G: Upgraded lock promise rejected');
                    _chai.expect(error).to.be.an.instanceof(_Error);
                });

                log.push('F: Request shared lock on \'resource\'');
                _Mutex.shared({
                    resource: 'resource'
                }).then(({
                    mode,
                    unlock
                }) => {
                    log.push(`H: Obtain ${mode} lock on 'resource'`);
                    unlocks.push(unlock);

                    _chai.expect(unlocks.length).to.equal(3);

                    unlocks.forEach(unlock => {
                        unlock();
                    });

                    _chai.expect(log).to.deep.equal([
                        'A: Request shared lock on \'resource\'',
                        'B: Obtain shared lock on \'resource\'',
                        'C: Request upgradable lock on \'resource\'',
                        'D: Obtain upgradable lock on \'resource\'',
                        'E: Request upgraded lock on \'resource\'',
                        'F: Request shared lock on \'resource\'',
                        'G: Upgraded lock promise rejected',
                        'H: Obtain shared lock on \'resource\''
                    ]);

                    callbackFunction();
                });
            });
        });
    });

    _test.it('should not time out if access is granted', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request exclusive lock on \'resource\'');
        _Mutex.exclusive({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Request exclusive lock on \'resource\'');
            _Mutex.exclusive({
                resource: 'resource',
                timeout: 55
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`G: Obtain ${mode} lock on 'resource'`);

                log.push('H: Unlock \'resource\'');
                unlock();
            });

            log.push('D: Request shared lock on \'resource\'');
            _Mutex.shared({
                resource: 'resource',
                timeout: 55
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`I: Obtain ${mode} lock on 'resource'`);

                _later(8, () => {
                    log.push('L: Unlock \'resource\'');
                    unlock();
                });
            });

            log.push('E: Request upgradable lock on \'resource\'');
            _Mutex.upgradable({
                resource: 'resource',
                timeout: 55
            }).then(({
                mode,
                unlock,
                upgrade
            }) => {
                log.push(`J: Obtain ${mode} lock on 'resource'`);

                log.push('K: Request upgraded lock on \'resource\'');
                upgrade({
                    timeout: 55
                }).then(({
                    mode
                }) => {
                    log.push(`M: Obtain ${mode} lock on 'resource'`);

                    log.push('N: Unlock \'resource\'');
                    unlock();

                    _chai.expect(log).to.deep.equal([
                        'A: Request exclusive lock on \'resource\'',
                        'B: Obtain exclusive lock on \'resource\'',
                        'C: Request exclusive lock on \'resource\'',
                        'D: Request shared lock on \'resource\'',
                        'E: Request upgradable lock on \'resource\'',
                        'F: Unlock \'resource\'',
                        'G: Obtain exclusive lock on \'resource\'',
                        'H: Unlock \'resource\'',
                        'I: Obtain shared lock on \'resource\'',
                        'J: Obtain upgradable lock on \'resource\'',
                        'K: Request upgraded lock on \'resource\'',
                        'L: Unlock \'resource\'',
                        'M: Obtain upgraded lock on \'resource\'',
                        'N: Unlock \'resource\''
                    ]);

                    callbackFunction();
                });
            });

            log.push('F: Unlock \'resource\'');
            unlock();
        });
    });

    _test.it('should prioritize exclusive access requests over shared access requests over upgradable access requests', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request upgradable lock on \'resource\'');
        _Mutex.upgradable({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Request upgradable lock on \'resource\'');
            _Mutex.upgradable({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`N: Obtain ${mode} lock on 'resource'`);

                log.push('O: Unlock \'resource\'');
                unlock();

                _chai.expect(log).to.deep.equal([
                    'A: Request upgradable lock on \'resource\'',
                    'B: Obtain upgradable lock on \'resource\'',
                    'C: Request upgradable lock on \'resource\'',
                    'D: Request exclusive lock on \'resource\'',
                    'E: Request shared lock on \'resource\'',
                    'F: Request shared lock on \'resource\'',
                    'G: Cancel shared lock request',
                    'H: Unlock \'resource\'',
                    'I: Shared lock promise rejected',
                    'J: Obtain exclusive lock on \'resource\'',
                    'K: Unlock \'resource\'',
                    'L: Obtain shared lock on \'resource\'',
                    'M: Unlock \'resource\'',
                    'N: Obtain upgradable lock on \'resource\'',
                    'O: Unlock \'resource\''
                ]);

                callbackFunction();
            });

            log.push('D: Request exclusive lock on \'resource\'');
            _Mutex.exclusive({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`J: Obtain ${mode} lock on 'resource'`);

                log.push('K: Unlock \'resource\'');
                unlock();
            });

            log.push('E: Request shared lock on \'resource\'');
            _Mutex.shared({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`L: Obtain ${mode} lock on 'resource'`);

                log.push('M: Unlock \'resource\'');
                unlock();
            });

            log.push('F: Request shared lock on \'resource\'');
            const promise = _Mutex.shared({
                resource: 'resource'
            });

            _chai.expect(promise).to.be.a('promise');
            _chai.expect(promise).to.have.property('cancel').that.is.a('function');
            _chai.expect(promise).to.have.property('mode').that.equals('shared');

            promise.catch(error => {
                log.push('I: Shared lock promise rejected');
                _chai.expect(error).to.be.an.instanceof(_Error);
            });

            log.push('G: Cancel shared lock request');
            promise.cancel();

            log.push('H: Unlock \'resource\'');
            unlock();
        });
    });

    _test.it('should not allow upgraded access to an unlocked resource', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request upgradable lock on \'resource\'');
        _Mutex.upgradable({
            resource: 'resource'
        }).then(({
            mode,
            unlock,
            upgrade
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Unlock \'resource\'');
            unlock();

            log.push('D: Request upgraded lock on \'resource\'');
            upgrade().catch(error => {
                log.push('E: Upgraded lock promise rejected');
                _chai.expect(error).to.be.an.instanceof(_Error);

                _chai.expect(log).to.deep.equal([
                    'A: Request upgradable lock on \'resource\'',
                    'B: Obtain upgradable lock on \'resource\'',
                    'C: Unlock \'resource\'',
                    'D: Request upgraded lock on \'resource\'',
                    'E: Upgraded lock promise rejected'
                ]);

                callbackFunction();
            });
        });
    });

    _test.it('should not allow upgraded access to resource while upgraded access has been granted', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request upgradable lock on \'resource\'');
        _Mutex.upgradable({
            resource: 'resource'
        }).then(({
            mode,
            unlock,
            upgrade
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Request upgraded lock on \'resource\'');
            upgrade().then(({
                mode
            }) => {
                log.push(`D: Obtain ${mode} lock on 'resource'`);

                log.push('E: Request upgraded lock on \'resource\'');
                upgrade().catch(error => {
                    log.push('F: Upgraded lock promise rejected');
                    _chai.expect(error).to.be.an.instanceof(_Error);

                    log.push('G: Unlock \'resource\'');
                    unlock();

                    _chai.expect(log).to.deep.equal([
                        'A: Request upgradable lock on \'resource\'',
                        'B: Obtain upgradable lock on \'resource\'',
                        'C: Request upgraded lock on \'resource\'',
                        'D: Obtain upgraded lock on \'resource\'',
                        'E: Request upgraded lock on \'resource\'',
                        'F: Upgraded lock promise rejected',
                        'G: Unlock \'resource\''
                    ]);

                    callbackFunction();
                });
            });
        });
    });

    _test.it('should not allow upgraded access to resource while upgraded access has been requested', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [],
            unlocks = [];

        log.push('A: Request shared lock on \'resource\'');
        _Mutex.shared({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`C: Obtain ${mode} lock on 'resource'`);
            unlocks.push(unlock);
        });

        log.push('B: Request upgradable lock on \'resource\'');
        _Mutex.upgradable({
            resource: 'resource'
        }).then(({
            mode,
            unlock,
            upgrade
        }) => {
            log.push(`D: Obtain ${mode} lock on 'resource'`);

            log.push('E: Request upgraded lock on \'resource\'');
            upgrade().then(() => {
                _chai.expect.fail('The first upgrade request must never be granted');
            }, error => {
                log.push('I: First upgrade request rejected');
                _chai.expect(error).to.be.an.instanceof(_Error);

                _chai.expect(unlocks.length).to.equal(1);

                unlocks.forEach(unlock => {
                    unlock();
                });

                _chai.expect(log).to.deep.equal([
                    'A: Request shared lock on \'resource\'',
                    'B: Request upgradable lock on \'resource\'',
                    'C: Obtain shared lock on \'resource\'',
                    'D: Obtain upgradable lock on \'resource\'',
                    'E: Request upgraded lock on \'resource\'',
                    'F: Request upgraded lock on \'resource\'',
                    'G: Upgraded lock promise rejected',
                    'H: Unlock \'resource\'',
                    'I: First upgrade request rejected'
                ]);

                callbackFunction();
            });

            log.push('F: Request upgraded lock on \'resource\'');
            upgrade().catch(error => {
                log.push('G: Upgraded lock promise rejected');
                _chai.expect(error).to.be.an.instanceof(_Error);

                log.push('H: Unlock \'resource\'');
                unlock();
            });
        });
    });

    _test.it('should reject a pending upgrade request when the upgradable lock is unlocked', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [],
            unlocks = [];

        log.push('A: Request shared lock on \'resource\'');
        _Mutex.shared({
            resource: 'resource'
        }).then(({
            mode,
            unlock
        }) => {
            log.push(`C: Obtain ${mode} lock on 'resource'`);
            unlocks.push(unlock);
        });

        log.push('B: Request upgradable lock on \'resource\'');
        _Mutex.upgradable({
            resource: 'resource'
        }).then(({
            mode,
            unlock,
            upgrade
        }) => {
            log.push(`D: Obtain ${mode} lock on 'resource'`);

            log.push('E: Request upgraded lock on \'resource\'');
            upgrade().then(() => {
                _chai.expect.fail('The pending upgrade must never be granted once the upgradable lock is unlocked');
            }, error => {
                log.push('G: Upgrade request rejected');
                _chai.expect(error).to.be.an.instanceof(_Error);

                _chai.expect(unlocks.length).to.equal(1);

                unlocks.forEach(unlock => {
                    unlock();
                });

                _chai.expect(log).to.deep.equal([
                    'A: Request shared lock on \'resource\'',
                    'B: Request upgradable lock on \'resource\'',
                    'C: Obtain shared lock on \'resource\'',
                    'D: Obtain upgradable lock on \'resource\'',
                    'E: Request upgraded lock on \'resource\'',
                    'F: Unlock \'resource\'',
                    'G: Upgrade request rejected'
                ]);

                callbackFunction();
            });

            log.push('F: Unlock \'resource\'');
            unlock();
        });
    });

    _test.it('should allow upgraded access more than once', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request upgradable lock on \'resource\'');
        _Mutex.upgradable({
            resource: 'resource'
        }).then(({
            mode,
            unlock,
            upgrade
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Request upgraded lock on \'resource\'');
            upgrade().then(({
                downgrade,
                mode
            }) => {
                log.push(`D: Obtain ${mode} lock on 'resource'`);

                log.push('E: Downgrade lock on \'resource\'');
                downgrade();

                log.push('F: Request upgraded lock on \'resource\'');
                upgrade().then(({
                    mode
                }) => {
                    log.push(`G: Obtain ${mode} lock on 'resource'`);

                    log.push('H: Unlock \'resource\'');
                    unlock();

                    _chai.expect(log).to.deep.equal([
                        'A: Request upgradable lock on \'resource\'',
                        'B: Obtain upgradable lock on \'resource\'',
                        'C: Request upgraded lock on \'resource\'',
                        'D: Obtain upgraded lock on \'resource\'',
                        'E: Downgrade lock on \'resource\'',
                        'F: Request upgraded lock on \'resource\'',
                        'G: Obtain upgraded lock on \'resource\'',
                        'H: Unlock \'resource\''
                    ]);

                    callbackFunction();
                });
            });
        });
    });

    _test.it('should ignore when upgraded access is downgraded more than once', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        log.push('A: Request upgradable lock on \'resource\'');
        _Mutex.upgradable({
            resource: 'resource'
        }).then(({
            mode,
            unlock,
            upgrade
        }) => {
            log.push(`B: Obtain ${mode} lock on 'resource'`);

            log.push('C: Request upgraded lock on \'resource\'');
            upgrade().then(({
                downgrade,
                mode
            }) => {
                log.push(`D: Obtain ${mode} lock on 'resource'`);

                log.push('E: Downgrade lock on \'resource\'');
                downgrade();

                log.push('F: Downgrade lock on \'resource\'');
                downgrade();

                log.push('G: Unlock \'resource\'');
                unlock();

                _chai.expect(log).to.deep.equal([
                    'A: Request upgradable lock on \'resource\'',
                    'B: Obtain upgradable lock on \'resource\'',
                    'C: Request upgraded lock on \'resource\'',
                    'D: Obtain upgraded lock on \'resource\'',
                    'E: Downgrade lock on \'resource\'',
                    'F: Downgrade lock on \'resource\'',
                    'G: Unlock \'resource\''
                ]);

                callbackFunction();
            });
        });
    });

    _test.it('should allow exclusive access to multiple resources', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        Promise.all([
            true,
            () => {
                // some function
            },
            123,
            {
                some: 'object'
            },
            'abc',
            Symbol('unique resource symbol')
        ].map(resource => {
            log.push(`Request exclusive lock on ${typeof resource} resource`);

            return _Mutex.exclusive({
                resource
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`Obtain ${mode} lock on ${typeof resource} resource`);
                return unlock;
            });
        })).then(unlocks => {
            _chai.expect(unlocks.length).to.equal(6);

            unlocks.forEach(unlock => {
                unlock();
            });

            _chai.expect(log).to.deep.equal([
                'Request exclusive lock on boolean resource',
                'Request exclusive lock on function resource',
                'Request exclusive lock on number resource',
                'Request exclusive lock on object resource',
                'Request exclusive lock on string resource',
                'Request exclusive lock on symbol resource',
                'Obtain exclusive lock on boolean resource',
                'Obtain exclusive lock on function resource',
                'Obtain exclusive lock on number resource',
                'Obtain exclusive lock on object resource',
                'Obtain exclusive lock on string resource',
                'Obtain exclusive lock on symbol resource'
            ]);

            callbackFunction();
        });
    });

    _test.it('should allow instances to act independently from each other', {
        timeout: 987
    }, (test, callbackFunction) => {
        const log = [];

        Promise.all([
            _Mutex, // The static instance
            _Mutex(),
            _Mutex(),
            _Mutex()
        ].map(mutex => {
            log.push('Request exclusive lock on \'resource\'');

            return mutex.exclusive({
                resource: 'resource'
            }).then(({
                mode,
                unlock
            }) => {
                log.push(`Obtain ${mode} lock on 'resource'`);
                return unlock;
            });
        })).then(unlocks => {
            _chai.expect(unlocks.length).to.equal(4);

            unlocks.forEach(unlock => {
                unlock();
            });

            _chai.expect(log).to.deep.equal([
                'Request exclusive lock on \'resource\'',
                'Request exclusive lock on \'resource\'',
                'Request exclusive lock on \'resource\'',
                'Request exclusive lock on \'resource\'',
                'Obtain exclusive lock on \'resource\'',
                'Obtain exclusive lock on \'resource\'',
                'Obtain exclusive lock on \'resource\'',
                'Obtain exclusive lock on \'resource\''
            ]);

            callbackFunction();
        });
    });

    _test.it('should expose a Symbol.dispose method on every lock type', {
        timeout: 987
    }, async () => {
        {
            using lock = await _Mutex.exclusive({
                resource: 'resource'
            });

            _chai.expect(lock).to.have.property('mode', 'exclusive');
            _chai.expect(lock[Symbol.dispose]).to.be.a('function');
        }

        {
            using lock = await _Mutex.shared({
                resource: 'resource'
            });

            _chai.expect(lock).to.have.property('mode', 'shared');
            _chai.expect(lock[Symbol.dispose]).to.be.a('function');
        }

        {
            using lock = await _Mutex.upgradable({
                resource: 'resource'
            });

            _chai.expect(lock).to.have.property('mode', 'upgradable');
            _chai.expect(lock[Symbol.dispose]).to.be.a('function');

            {
                using upgradedLock = await lock.upgrade();

                _chai.expect(upgradedLock).to.have.property('mode', 'upgraded');
                _chai.expect(upgradedLock[Symbol.dispose]).to.be.a('function');
            }
        }
    });

    _test.it('should automatically release an exclusive lock when disposed', {
        timeout: 987
    }, async () => {
        const log = [];

        {
            using lock = await _Mutex.exclusive({
                resource: 'resource'
            });

            log.push(`A: Obtain ${lock.mode} lock on 'resource'`);
        }

        log.push('B: Exclusive lock automatically released');

        {
            // If the lock had not been released this request would block forever.
            using lock = await _Mutex.exclusive({
                resource: 'resource'
            });

            log.push(`C: Obtain ${lock.mode} lock on 'resource' again`);
        }

        log.push('D: Exclusive lock automatically released again');

        _chai.expect(log).to.deep.equal([
            'A: Obtain exclusive lock on \'resource\'',
            'B: Exclusive lock automatically released',
            'C: Obtain exclusive lock on \'resource\' again',
            'D: Exclusive lock automatically released again'
        ]);
    });

    _test.it('should automatically release a shared lock when disposed', {
        timeout: 987
    }, async () => {
        const log = [];

        {
            using lock = await _Mutex.shared({
                resource: 'resource'
            });

            log.push(`A: Obtain ${lock.mode} lock on 'resource'`);
        }

        log.push('B: Shared lock automatically released');

        {
            // An exclusive lock can only be acquired once the shared lock is released.
            using lock = await _Mutex.exclusive({
                resource: 'resource'
            });

            log.push(`C: Obtain ${lock.mode} lock on 'resource'`);
        }

        _chai.expect(log).to.deep.equal([
            'A: Obtain shared lock on \'resource\'',
            'B: Shared lock automatically released',
            'C: Obtain exclusive lock on \'resource\''
        ]);
    });

    _test.it('should automatically release an upgradable lock when disposed', {
        timeout: 987
    }, async () => {
        const log = [];

        {
            using lock = await _Mutex.upgradable({
                resource: 'resource'
            });

            log.push(`A: Obtain ${lock.mode} lock on 'resource'`);
        }

        log.push('B: Upgradable lock automatically released');

        {
            // An exclusive lock can only be acquired once the upgradable lock is released.
            using lock = await _Mutex.exclusive({
                resource: 'resource'
            });

            log.push(`C: Obtain ${lock.mode} lock on 'resource'`);
        }

        _chai.expect(log).to.deep.equal([
            'A: Obtain upgradable lock on \'resource\'',
            'B: Upgradable lock automatically released',
            'C: Obtain exclusive lock on \'resource\''
        ]);
    });

    _test.it('should automatically downgrade an upgraded lock when disposed', {
        timeout: 987
    }, async () => {
        const log = [];

        {
            using lock = await _Mutex.upgradable({
                resource: 'resource'
            });

            log.push(`A: Obtain ${lock.mode} lock on 'resource'`);

            {
                using upgradedLock = await lock.upgrade();

                log.push(`B: Obtain ${upgradedLock.mode} lock on 'resource'`);
            }

            log.push('C: Upgraded lock automatically downgraded');

            {
                // A shared lock is compatible with an upgradable lock but not an upgraded lock, so its acquisition proves the downgrade occurred.
                using sharedLock = await _Mutex.shared({
                    resource: 'resource'
                });

                log.push(`D: Obtain ${sharedLock.mode} lock on 'resource'`);
            }
        }

        log.push('E: Upgradable lock automatically released');

        _chai.expect(log).to.deep.equal([
            'A: Obtain upgradable lock on \'resource\'',
            'B: Obtain upgraded lock on \'resource\'',
            'C: Upgraded lock automatically downgraded',
            'D: Obtain shared lock on \'resource\'',
            'E: Upgradable lock automatically released'
        ]);
    });

    _test.it('should release a lock when disposed even if the protected code throws', {
        timeout: 987
    }, async () => {
        const log = [];

        log.push('A: Enter protected section');

        try {
            using lock = await _Mutex.exclusive({
                resource: 'resource'
            });

            log.push(`B: Obtain ${lock.mode} lock on 'resource'`);

            throw _Error({
                message: 'Something failed in the protected section'
            });
        } catch (error) {
            log.push('C: Caught error from protected section');
            _chai.expect(error).to.be.an.instanceof(_Error);
        }

        log.push('D: Exclusive lock automatically released despite the error');

        {
            // If the lock had leaked on the error path this request would block forever.
            using lock = await _Mutex.exclusive({
                resource: 'resource'
            });

            log.push(`E: Obtain ${lock.mode} lock on 'resource'`);
        }

        _chai.expect(log).to.deep.equal([
            'A: Enter protected section',
            'B: Obtain exclusive lock on \'resource\'',
            'C: Caught error from protected section',
            'D: Exclusive lock automatically released despite the error',
            'E: Obtain exclusive lock on \'resource\''
        ]);
    });

    _test.it('should support await using for lock disposal', {
        timeout: 987
    }, async () => {
        const log = [];

        {
            await using lock = await _Mutex.exclusive({
                resource: 'resource'
            });

            log.push(`A: Obtain ${lock.mode} lock on 'resource'`);
        }

        log.push('B: Exclusive lock automatically released');

        {
            await using lock = await _Mutex.exclusive({
                resource: 'resource'
            });

            log.push(`C: Obtain ${lock.mode} lock on 'resource'`);
        }

        _chai.expect(log).to.deep.equal([
            'A: Obtain exclusive lock on \'resource\'',
            'B: Exclusive lock automatically released',
            'C: Obtain exclusive lock on \'resource\''
        ]);
    });

    _test.it('should ignore an explicit unlock followed by automatic disposal', {
        timeout: 987
    }, async () => {
        const log = [];

        {
            using lock = await _Mutex.exclusive({
                resource: 'resource'
            });

            log.push(`A: Obtain ${lock.mode} lock on 'resource'`);

            log.push('B: Explicitly unlock \'resource\'');
            lock.unlock();
        }

        log.push('C: Automatic disposal after an explicit unlock is a no-op');

        {
            using lock = await _Mutex.exclusive({
                resource: 'resource'
            });

            log.push(`D: Obtain ${lock.mode} lock on 'resource'`);
        }

        _chai.expect(log).to.deep.equal([
            'A: Obtain exclusive lock on \'resource\'',
            'B: Explicitly unlock \'resource\'',
            'C: Automatic disposal after an explicit unlock is a no-op',
            'D: Obtain exclusive lock on \'resource\''
        ]);
    });

    _test.it('should synchronously grant an exclusive lock with tryExclusive', () => {
        const mutex = _Mutex(),

            lock = mutex.tryExclusive({
                resource: 'resource'
            });

        _chai.expect(lock).to.have.property('mode', 'exclusive');
        _chai.expect(lock.unlock).to.be.a('function');
        _chai.expect(lock[Symbol.dispose]).to.be.a('function');

        // A second synchronous attempt returns null while the lock is held.
        _chai.expect(mutex.tryExclusive({
            resource: 'resource'
        })).to.equal(null);

        lock.unlock();

        // Once released the resource can be acquired again.
        {
            const reacquiredLock = mutex.tryExclusive({
                resource: 'resource'
            });

            _chai.expect(reacquiredLock).to.have.property('mode', 'exclusive');

            reacquiredLock.unlock();
        }
    });

    _test.it('should not grant tryExclusive while shared or upgradable access is held', () => {
        const mutex = _Mutex(),
            sharedLock = mutex.tryShared({
                resource: 'resource'
            });

        _chai.expect(mutex.tryExclusive({
            resource: 'resource'
        })).to.equal(null);

        sharedLock.unlock();

        {
            const upgradableLock = mutex.tryUpgradable({
                resource: 'resource'
            });

            _chai.expect(mutex.tryExclusive({
                resource: 'resource'
            })).to.equal(null);

            upgradableLock.unlock();
        }
    });

    _test.it('should synchronously grant shared locks with tryShared', () => {
        const mutex = _Mutex(),

            firstSharedLock = mutex.tryShared({
                resource: 'resource'
            }),
            secondSharedLock = mutex.tryShared({
                resource: 'resource'
            }),
            upgradableLock = mutex.tryUpgradable({
                resource: 'resource'
            });

        // Multiple shared locks coexist, and an upgradable lock is compatible too.
        _chai.expect(firstSharedLock).to.have.property('mode', 'shared');
        _chai.expect(secondSharedLock).to.have.property('mode', 'shared');
        _chai.expect(upgradableLock).to.have.property('mode', 'upgradable');

        firstSharedLock.unlock();
        secondSharedLock.unlock();
        upgradableLock.unlock();
    });

    _test.it('should not grant tryShared while exclusive access is held or requested', async () => {
        const mutex = _Mutex(),

            exclusiveLock = await mutex.exclusive({
                resource: 'resource'
            });

        // Exclusive access is held.
        _chai.expect(mutex.tryShared({
            resource: 'resource'
        })).to.equal(null);

        exclusiveLock.unlock();

        {
            // A shared lock is held with an exclusive request queued behind it.
            const blockingSharedLock = await mutex.shared({
                    resource: 'resource'
                }),
                queuedExclusivePromise = mutex.exclusive({
                    resource: 'resource'
                });

            // A writer is queued, so tryShared must not jump ahead of it.
            _chai.expect(mutex.tryShared({
                resource: 'resource'
            })).to.equal(null);

            blockingSharedLock.unlock();

            (await queuedExclusivePromise).unlock();
        }
    });

    _test.it('should synchronously grant an upgradable lock with tryUpgradable', () => {
        const mutex = _Mutex(),
            sharedLock = mutex.tryShared({
                resource: 'resource'
            }),
            upgradableLock = mutex.tryUpgradable({
                resource: 'resource'
            });

        _chai.expect(upgradableLock).to.have.property('mode', 'upgradable');
        _chai.expect(upgradableLock.tryUpgrade).to.be.a('function');
        _chai.expect(upgradableLock.upgrade).to.be.a('function');

        // A shared lock is compatible with an upgradable lock.
        _chai.expect(sharedLock).to.have.property('mode', 'shared');

        // A second upgradable lock is not.
        _chai.expect(mutex.tryUpgradable({
            resource: 'resource'
        })).to.equal(null);

        sharedLock.unlock();
        upgradableLock.unlock();
    });

    _test.it('should synchronously upgrade with tryUpgrade when no shared locks are held', () => {
        const mutex = _Mutex(),
            upgradableLock = mutex.tryUpgradable({
                resource: 'resource'
            }),
            upgradedLock = upgradableLock.tryUpgrade();

        _chai.expect(upgradedLock).to.have.property('mode', 'upgraded');
        _chai.expect(upgradedLock.downgrade).to.be.a('function');
        _chai.expect(upgradedLock[Symbol.dispose]).to.be.a('function');

        // While upgraded, a shared lock cannot be acquired.
        _chai.expect(mutex.tryShared({
            resource: 'resource'
        })).to.equal(null);

        upgradedLock.downgrade();

        // After downgrading, a shared lock is compatible again.
        {
            const sharedLock = mutex.tryShared({
                resource: 'resource'
            });

            _chai.expect(sharedLock).to.have.property('mode', 'shared');

            sharedLock.unlock();
        }

        upgradableLock.unlock();
    });

    _test.it('should not upgrade with tryUpgrade while shared locks are held or after unlock', () => {
        const mutex = _Mutex(),
            sharedLock = mutex.tryShared({
                resource: 'resource'
            }),
            upgradableLock = mutex.tryUpgradable({
                resource: 'resource'
            });

        // A reader is present, so a synchronous upgrade is impossible.
        _chai.expect(upgradableLock.tryUpgrade()).to.equal(null);

        sharedLock.unlock();

        // Now it succeeds, but a second upgrade returns null because it is already upgraded.
        _chai.expect(upgradableLock.tryUpgrade()).to.have.property('mode', 'upgraded');
        _chai.expect(upgradableLock.tryUpgrade()).to.equal(null);

        upgradableLock.unlock();

        // After the upgradable lock is released, tryUpgrade returns null.
        _chai.expect(upgradableLock.tryUpgrade()).to.equal(null);
    });

    _test.it('should not upgrade with tryUpgrade while an asynchronous upgrade is pending', async () => {
        const mutex = _Mutex(),
            reader = await mutex.shared({
                resource: 'resource'
            }),
            upgradableLock = await mutex.upgradable({
                resource: 'resource'
            }),
            upgradePromise = upgradableLock.upgrade();

        // An asynchronous upgrade is queued behind the reader.
        _chai.expect(upgradableLock.tryUpgrade()).to.equal(null);

        let error;

        try {
            upgradePromise.cancel();
            await upgradePromise;
        } catch (caughtError) {
            error = caughtError;
        }

        _chai.expect(error).to.be.an.instanceof(_Error);

        reader.unlock();
        upgradableLock.unlock();
    });

    _test.it('should support using declarations with try methods', () => {
        const mutex = _Mutex();

        {
            using lock = mutex.tryExclusive({
                resource: 'resource'
            });

            _chai.expect(lock).to.have.property('mode', 'exclusive');

            // A second synchronous attempt returns null while the lock is held.
            _chai.expect(mutex.tryExclusive({
                resource: 'resource'
            })).to.equal(null);
        }

        // The using declaration disposed the lock, so the resource is free again.
        {
            using lock = mutex.tryExclusive({
                resource: 'resource'
            });

            _chai.expect(lock).to.have.property('mode', 'exclusive');
        }
    });

    _test.it('should reject a lock request whose signal is already aborted', async () => {
        const abortController = new AbortController(),
            mutex = _Mutex();

        abortController.abort(_Error({
            message: 'aborted reason'
        }));

        await Promise.all([
            'exclusive',
            'shared',
            'upgradable'
        ].map(async mode => {
            let error;

            try {
                await mutex[mode]({
                    resource: 'resource',
                    signal: abortController.signal
                });
            } catch (caughtError) {
                error = caughtError;
            }

            _chai.expect(error).to.be.an.instanceof(_Error);
            _chai.expect(error).to.have.property('name', 'AbortError');
            _chai.expect(error.cause).to.have.property('message', 'aborted reason');
            _chai.expect(error.details).to.deep.equal({
                mode,
                resource: 'resource'
            });
        }));
    });

    _test.it('should reject a pending lock request when its signal aborts and free the queue', async () => {
        const abortController = new AbortController(),
            mutex = _Mutex(),

            heldLock = await mutex.exclusive({
                resource: 'resource'
            }),
            queuedPromise = mutex.exclusive({
                resource: 'resource',
                signal: abortController.signal
            });

        abortController.abort();

        let error;

        try {
            await queuedPromise;
        } catch (caughtError) {
            error = caughtError;
        }

        _chai.expect(error).to.be.an.instanceof(_Error);
        _chai.expect(error).to.have.property('name', 'AbortError');

        heldLock.unlock();

        // The aborted request left no zombie in the queue.
        {
            const nextLock = await mutex.exclusive({
                resource: 'resource'
            });

            _chai.expect(nextLock).to.have.property('mode', 'exclusive');

            nextLock.unlock();
        }
    });

    _test.it('should not reject a queued lock once it is granted even if its signal later aborts', async () => {
        const abortController = new AbortController(),
            mutex = _Mutex(),

            heldLock = await mutex.exclusive({
                resource: 'resource'
            }),
            queuedPromise = mutex.exclusive({
                resource: 'resource',
                signal: abortController.signal
            });

        _chai.expect(heldLock).to.have.property('mode').that.equals('exclusive');
        _chai.expect(queuedPromise).to.have.property('mode').that.equals('exclusive');

        heldLock.unlock();

        {
            // If the abort listener had leaked, awaiting here would reject.
            const grantedLock = await queuedPromise;

            _chai.expect(grantedLock).to.have.property('mode', 'exclusive');

            abortController.abort();

            _chai.expect(grantedLock).to.have.property('mode', 'exclusive');

            grantedLock.unlock();
        }
    });

    _test.it('should cancel a pending request when a signal passed to cancel aborts', async () => {
        const abortController = new AbortController(),
            mutex = _Mutex(),

            heldLock = await mutex.exclusive({
                resource: 'resource'
            }),
            queuedPromise = mutex.exclusive({
                resource: 'resource'
            });

        // Arm cancellation against a signal.
        queuedPromise.cancel({
            signal: abortController.signal
        });
        abortController.abort();

        let error;

        try {
            await queuedPromise;
        } catch (caughtError) {
            error = caughtError;
        }

        _chai.expect(error).to.be.an.instanceof(_Error);
        _chai.expect(error).to.have.property('name', 'AbortError');

        heldLock.unlock();
    });

    _test.it('should cancel immediately when a signal passed to cancel is already aborted', async () => {
        const abortController = new AbortController(),
            mutex = _Mutex(),

            heldLock = await mutex.exclusive({
                resource: 'resource'
            }),
            queuedPromise = mutex.exclusive({
                resource: 'resource'
            });

        abortController.abort();
        queuedPromise.cancel({
            signal: abortController.signal
        });

        let error;

        try {
            await queuedPromise;
        } catch (caughtError) {
            error = caughtError;
        }

        _chai.expect(error).to.be.an.instanceof(_Error);
        _chai.expect(error).to.have.property('name', 'AbortError');

        heldLock.unlock();
    });

    _test.it('should support aborting a pending upgrade with a signal', async () => {
        const abortController = new AbortController(),
            mutex = _Mutex(),
            reader = await mutex.shared({
                resource: 'resource'
            }),
            upgradableLock = await mutex.upgradable({
                resource: 'resource'
            }),
            upgradePromise = upgradableLock.upgrade({
                signal: abortController.signal
            });

        abortController.abort();

        let error;

        try {
            await upgradePromise;
        } catch (caughtError) {
            error = caughtError;
        }

        _chai.expect(error).to.be.an.instanceof(_Error);
        _chai.expect(error).to.have.property('name', 'AbortError');
        _chai.expect(error.details).to.have.property('mode', 'upgraded');

        reader.unlock();
        upgradableLock.unlock();
    });

    _test.it('should reject an upgrade whose signal is already aborted', async () => {
        const abortController = new AbortController(),
            upgradableLock = await _Mutex().upgradable({
                resource: 'resource'
            });

        abortController.abort();

        let error;

        try {
            await upgradableLock.upgrade({
                signal: abortController.signal
            });
        } catch (caughtError) {
            error = caughtError;
        }

        _chai.expect(error).to.be.an.instanceof(_Error);
        _chai.expect(error).to.have.property('name', 'AbortError');
        _chai.expect(error.details).to.have.property('mode', 'upgraded');

        upgradableLock.unlock();
    });

    _test.it('should time out a request with a finite timeout of zero or a negative number', async () => {
        const mutex = _Mutex(),

            heldLock = await mutex.exclusive({
                resource: 'resource'
            });

        await Promise.all([
            0,
            -5
        ].map(async timeout => {
            let error;

            try {
                await mutex.exclusive({
                    resource: 'resource',
                    timeout
                });
            } catch (caughtError) {
                error = caughtError;
            }

            _chai.expect(error).to.be.an.instanceof(_Error);
            _chai.expect(error).to.have.property('name', 'TimeoutError');
            _chai.expect(error.details).to.deep.equal({
                duration: timeout,
                mode: 'exclusive',
                resource: 'resource'
            });
        }));

        heldLock.unlock();
    });

    _test.it('should not time out a request with a non-finite timeout', async () => {
        const mutex = _Mutex(),

            heldLock = await mutex.exclusive({
                resource: 'resource'
            }),
            queuedPromise = mutex.exclusive({
                resource: 'resource',
                timeout: Infinity
            });

        let settled = false;

        queuedPromise.then(() => {
            settled = true;
        }, () => {
            settled = true;
        });

        await new Promise(resolve => {
            _later(40, resolve);
        });

        // Infinity is not finite, so no timeout was scheduled.
        _chai.expect(settled).to.equal(false);

        queuedPromise.cancel();
        heldLock.unlock();
    });

    _test.it('should reject a canceled request with a CanceledError', async () => {
        const mutex = _Mutex(),

            heldLock = await mutex.exclusive({
                resource: 'resource'
            }),
            queuedPromise = mutex.exclusive({
                resource: 'resource'
            });

        queuedPromise.cancel();

        let error;

        try {
            await queuedPromise;
        } catch (caughtError) {
            error = caughtError;
        }

        _chai.expect(error).to.be.an.instanceof(_Error);
        _chai.expect(error).to.have.property('name', 'CanceledError');
        _chai.expect(error.details).to.deep.equal({
            mode: 'exclusive',
            resource: 'resource'
        });

        heldLock.unlock();
    });

    _test.it('should reject a pending upgrade with an UpgradeError when the upgradable lock is unlocked', async () => {
        const mutex = _Mutex(),
            upgradableLock = await mutex.upgradable({
                resource: 'resource'
            }),

            sharedLock = await mutex.shared({
                resource: 'resource'
            }),
            upgradePromise = upgradableLock.upgrade();

        _chai.expect(sharedLock).to.have.property('mode', 'shared');

        upgradableLock.unlock();

        let error;

        try {
            await upgradePromise;
        } catch (caughtError) {
            error = caughtError;
        }

        _chai.expect(error).to.be.an.instanceof(_Error);
        _chai.expect(error).to.have.property('details').that.deep.equals({
            mode: 'upgraded',
            resource: 'resource'
        });
        _chai.expect(error).to.have.property('message', 'The upgradable lock was unlocked before the upgrade was granted');
        _chai.expect(error).to.have.property('name', 'UpgradeError');

        sharedLock.unlock();
    });

    _test.it('should reject invalid upgrade requests with an UpgradeError', async () => {
        const mutex = _Mutex();

        {
            // Upgrading after the upgradable lock has been unlocked.
            const upgradableLock = await mutex.upgradable({
                resource: 'resource'
            });

            upgradableLock.unlock();

            let error;

            try {
                await upgradableLock.upgrade();
            } catch (caughtError) {
                error = caughtError;
            }

            _chai.expect(error).to.be.an.instanceof(_Error);
            _chai.expect(error).to.have.property('name', 'UpgradeError');
        }

        {
            // Upgrading when already upgraded.
            const upgradableLock = await mutex.upgradable({
                    resource: 'resource'
                }),
                upgradedLock = await upgradableLock.upgrade();

            let error;

            try {
                await upgradableLock.upgrade();
            } catch (caughtError) {
                error = caughtError;
            }

            _chai.expect(error).to.be.an.instanceof(_Error);
            _chai.expect(error).to.have.property('name', 'UpgradeError');

            upgradedLock.downgrade();
            upgradableLock.unlock();
        }
    });

    _test.it('should cancel all pending lock requests', async () => {
        const mutex = _Mutex(),

            exclusiveLock = await mutex.exclusive({
                resource: 'a'
            });

        {
            const promises = [
                mutex.exclusive({
                    resource: 'a'
                }),
                mutex.shared({
                    resource: 'a'
                }),
                mutex.upgradable({
                    resource: 'a'
                })
            ];

            _chai.expect(mutex.cancelAll()).to.equal(mutex);

            await Promise.all(promises.map(promise => promise.then(() => {
                _chai.expect.fail('Expected promise to reject');
            }, error => {
                _chai.expect(error).to.be.an.instanceof(_Error);
                _chai.expect(error).to.have.property('message', 'Lock request canceled');
                _chai.expect(error).to.have.property('name', 'CanceledError');
            })));
        }

        exclusiveLock.unlock();

        {
            const sharedLock = await mutex.shared({
                resource: 'a'
            });

            _chai.expect(sharedLock).to.have.property('mode', 'shared');

            sharedLock.unlock();
        }
    });

    _test.it('should cancel all pending lock requests with a reason', async () => {
        const mutex = _Mutex(),

            exclusiveLock = await mutex.exclusive({
                resource: 'a'
            });

        {
            const promise = mutex.shared({
                resource: 'a'
            });

            mutex.cancelAll({
                reason: _Error({
                    message: 'Custom reason',
                    name: 'CustomError'
                })
            });

            await promise.then(() => {
                _chai.expect.fail('Expected promise to reject');
            }, error => {
                _chai.expect(error).to.have.property('message', 'Custom reason');
                _chai.expect(error).to.have.property('name', 'CustomError');
            });
        }

        exclusiveLock.unlock();
    });

    _test.it('should cancel all pending lock requests upon signal abort', async () => {
        const abortController = new AbortController(),
            mutex = _Mutex(),

            exclusiveLock = await mutex.exclusive({
                resource: 'a'
            });

        {
            const promises = [
                mutex.shared({
                    resource: 'a'
                })
            ];

            _chai.expect(mutex.cancelAll({
                signal: abortController.signal
            })).to.equal(mutex);

            mutex.cancelAll({
                signal: abortController.signal
            });

            promises.push(mutex.exclusive({
                resource: 'a'
            }));

            abortController.abort('some reason');

            await Promise.all(promises.map(promise => promise.then(() => {
                _chai.expect.fail('Expected promise to reject');
            }, error => {
                _chai.expect(error).to.be.an.instanceof(_Error);
                _chai.expect(error).to.have.property('error', 'some reason');
                _chai.expect(error).to.have.property('message', 'Lock request aborted');
                _chai.expect(error).to.have.property('name', 'AbortError');
            })));
        }

        exclusiveLock.unlock();
    });

    _test.it('should cancel all pending lock requests upon disposal', async () => {
        let exclusiveLock,
            promise;

        {
            using mutex = _Mutex();

            exclusiveLock = await mutex.exclusive({
                resource: 'a'
            });

            promise = mutex.shared({
                resource: 'a'
            });
        }

        await promise.then(() => {
            _chai.expect.fail('Expected promise to reject');
        }, error => {
            _chai.expect(error).to.be.an.instanceof(_Error);
            _chai.expect(error).to.have.property('message', 'Mutex disposed');
            _chai.expect(error).to.have.property('name', 'DisposedError');
        });

        exclusiveLock.unlock();
    });

    _test.it('should stop listening to abort signals upon disposal', () => {
        const abortController = new AbortController();

        {
            using mutex = _Mutex();

            mutex.cancelAll({
                signal: abortController.signal
            });

            _chai.expect(_events.getEventListeners(abortController.signal, 'abort')).to.have.lengthOf(1);
        }

        _chai.expect(_events.getEventListeners(abortController.signal, 'abort')).to.have.lengthOf(0);
    });

    _test.it('should cancel all pending lock requests on the static mutex', async () => {
        const resource = Symbol('staticCancelAllResource'),

            exclusiveLock = await _Mutex.exclusive({
                resource
            });

        {
            const promise = _Mutex.shared({
                resource
            });

            _Mutex.cancelAll();

            await promise.then(() => {
                _chai.expect.fail('Expected promise to reject');
            }, error => {
                _chai.expect(error).to.have.property('name', 'CanceledError');
            });
        }

        exclusiveLock.unlock();
    });
});
