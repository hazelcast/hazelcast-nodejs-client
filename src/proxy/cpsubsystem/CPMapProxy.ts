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

import assert from 'assert';
import {BaseCPProxy} from './BaseCPProxy';
import {ICPMap} from '../ICPMap';
import {CPProxyManager} from './CPProxyManager';
import {RaftGroupId} from './RaftGroupId';
import {InvocationService} from '../../invocation/InvocationService';
import {SerializationService} from '../../serialization/SerializationService';
import {SchemaNotReplicatedError} from '../../core';
import {Data} from '../../serialization';
import {CPMapGetCodec} from '../../codec/CPMapGetCodec';
import {CPMapPutCodec} from '../../codec/CPMapPutCodec';
import {CPMapSetCodec} from '../../codec/CPMapSetCodec';
import {CPMapRemoveCodec} from '../../codec/CPMapRemoveCodec';
import {CPMapDeleteCodec} from '../../codec/CPMapDeleteCodec';
import {CPMapCompareAndSetCodec} from '../../codec/CPMapCompareAndSetCodec';
import {CPMapPutIfAbsentCodec} from '../../codec/CPMapPutIfAbsentCodec';

/** @internal */
export class CPMapProxy<K, V> extends BaseCPProxy implements ICPMap<K, V> {

    constructor(
        groupId: RaftGroupId,
        proxyName: string,
        objectName: string,
        invocationService: InvocationService,
        serializationService: SerializationService
    ) {
        super(
            CPProxyManager.MAP_SERVICE,
            groupId,
            proxyName,
            objectName,
            invocationService,
            serializationService
        );
    }

    set(key: K, value: V): Promise<void> {
        assert(key != null, 'Key cannot be null');
        assert(value != null, 'Value cannot be null');
        let keyData: Data, valueData: Data;
        try {
            keyData = this.toData(key);
            valueData = this.toData(value);
        } catch (e) {
            if (e instanceof SchemaNotReplicatedError) {
                return this.registerSchema(e.schema, e.clazz).then(() => this.set(key, value));
            }
            throw e;
        }

        return this.encodeInvokeOnRandomTarget(
            CPMapSetCodec,
            () => {},
            this.groupId,
            this.objectName,
            keyData,
            valueData
        );
    }

    get(key: K): Promise<V | null> {
        assert(key != null, 'Key cannot be null');
        let keyData: Data;
        try {
            keyData = this.toData(key);
        } catch (e) {
            if (e instanceof SchemaNotReplicatedError) {
                return this.registerSchema(e.schema, e.clazz).then(() => this.get(key));
            }
            throw e;
        }

        return this.encodeInvokeOnRandomTarget(
            CPMapGetCodec,
            (clientMessage) => {
                const response = CPMapGetCodec.decodeResponse(clientMessage);
                if (response == null) {
                    return null;
                }
                return this.toObject(response);
            },
            this.groupId,
            this.objectName,
            keyData
        );
    }

    put(key: K, value: V): Promise<V | null> {
        assert(key != null, 'Key cannot be null');
        assert(value != null, 'Value cannot be null');
        let keyData: Data, valueData: Data;
        try {
            keyData = this.toData(key);
            valueData = this.toData(value);
        } catch (e) {
            if (e instanceof SchemaNotReplicatedError) {
                return this.registerSchema(e.schema, e.clazz).then(() => this.put(key, value));
            }
            throw e;
        }

        return this.encodeInvokeOnRandomTarget(
            CPMapPutCodec,
            (clientMessage) => {
                const response = CPMapPutCodec.decodeResponse(clientMessage);
                if (response == null) {
                    return null;
                }
                return this.toObject(response);
            },
            this.groupId,
            this.objectName,
            keyData,
            valueData
        );
    }

    putIfAbsent(key: K, value: V): Promise<V | null> {
        assert(key != null, 'Key cannot be null');
        assert(value != null, 'Value cannot be null');
        let keyData: Data, valueData: Data;
        try {
            keyData = this.toData(key);
            valueData = this.toData(value);
        } catch (e) {
            if (e instanceof SchemaNotReplicatedError) {
                return this.registerSchema(e.schema, e.clazz).then(() => this.putIfAbsent(key, value));
            }
            throw e;
        }

        return this.encodeInvokeOnRandomTarget(
            CPMapPutIfAbsentCodec,
            (clientMessage) => {
                const response = CPMapPutIfAbsentCodec.decodeResponse(clientMessage);
                if (response == null) {
                    return null;
                }
                return this.toObject(response);
            },
            this.groupId,
            this.objectName,
            keyData,
            valueData
        );
    }

    remove(key: K): Promise<V | null> {
        assert(key != null, 'Key cannot be null');
        let keyData: Data;
        try {
            keyData = this.toData(key);
        } catch (e) {
            if (e instanceof SchemaNotReplicatedError) {
                return this.registerSchema(e.schema, e.clazz).then(() => this.remove(key));
            }
            throw e;
        }

        return this.encodeInvokeOnRandomTarget(
            CPMapRemoveCodec,
            (clientMessage) => {
                const response = CPMapRemoveCodec.decodeResponse(clientMessage);
                if (response == null) {
                    return null;
                }
                return this.toObject(response);
            },
            this.groupId,
            this.objectName,
            keyData
        );
    }

    delete(key: K): Promise<void> {
        assert(key != null, 'Key cannot be null');
        let keyData: Data;
        try {
            keyData = this.toData(key);
        } catch (e) {
            if (e instanceof SchemaNotReplicatedError) {
                return this.registerSchema(e.schema, e.clazz).then(() => this.delete(key));
            }
            throw e;
        }

        return this.encodeInvokeOnRandomTarget(
            CPMapDeleteCodec,
            () => {},
            this.groupId,
            this.objectName,
            keyData
        );
    }

    compareAndSet(key: K, expect: V, update: V): Promise<boolean> {
        assert(key != null, 'Key cannot be null');
        assert(expect != null, 'Expected value cannot be null');
        assert(update != null, 'New value cannot be null');
        let keyData: Data, expectedData: Data, newData: Data;
        try {
            keyData = this.toData(key);
            expectedData = this.toData(expect);
            newData = this.toData(update);
        } catch (e) {
            if (e instanceof SchemaNotReplicatedError) {
                return this.registerSchema(e.schema, e.clazz).then(() => this.compareAndSet(key, expect, update));
            }
            throw e;
        }

        return this.encodeInvokeOnRandomTarget(
            CPMapCompareAndSetCodec,
            CPMapCompareAndSetCodec.decodeResponse,
            this.groupId,
            this.objectName,
            keyData,
            expectedData,
            newData
        );
    }
}
