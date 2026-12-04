/*
 * Copyright (c) 2008-2026, Hazelcast, Inc. All Rights Reserved.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import {DistributedObject} from '../core';

/**
 * A distributed, strongly-consistent key/value map in the CP Subsystem (Raft-backed).
 *
 * ICPMap is part of the Hazelcast CP Subsystem and is backed by the Raft consensus
 * algorithm, so it provides linearizability (strong consistency) during crash failures
 * and network partitions. It is CP with respect to the CAP principle: if a network
 * partition occurs, it remains available on at most one side of the partition.
 *
 * Both keys and values must be non-`null`; passing `null`/`undefined` as a key or a
 * value throws an `AssertionError` on the client side.
 */
export interface ICPMap<K, V> extends DistributedObject {

    /**
     * Sets the given value for the given key.
     *
     * @param key The key.
     * @param value The value to be associated with the key.
     */
    set(key: K, value: V): Promise<void>;

    /**
     * Gets the value associated with the given key.
     *
     * @param key The key.
     * @returns The value associated with the key, or `null` if there is no such mapping.
     */
    get(key: K): Promise<V | null>;

    /**
     * Associates the given value with the given key and returns the old value.
     *
     * @param key The key.
     * @param value The value to be associated with the key.
     * @returns The value previously associated with the key, or `null` if there was no
     *          mapping for the key.
     */
    put(key: K, value: V): Promise<V | null>;

    /**
     * Associates the given value with the given key if it isn't already present and
     * returns the old value.
     *
     * @param key The key.
     * @param value The value to be associated with the key.
     * @returns The value previously associated with the key, or `null` if there was no
     *          mapping for the key.
     */
    putIfAbsent(key: K, value: V): Promise<V | null>;

    /**
     * Removes the mapping for the given key and returns the removed value.
     *
     * @param key The key.
     * @returns The value that was associated with the key, or `null` if there was no
     *          mapping for the key.
     */
    remove(key: K): Promise<V | null>;

    /**
     * Removes the mapping for the given key.
     *
     * @param key The key.
     */
    delete(key: K): Promise<void>;

    /**
     * Atomically sets the value for the given key to `update` only if the current value
     * is equal to `expect`.
     *
     * @param key The key.
     * @param expect The expected current value.
     * @param update The new value.
     * @returns `true` if the value was changed, `false` otherwise.
     */
    compareAndSet(key: K, expect: V, update: V): Promise<boolean>;
}
