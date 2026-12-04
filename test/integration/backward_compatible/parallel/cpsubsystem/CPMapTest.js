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
'use strict';

const chai = require('chai');
chai.use(require('chai-as-promised'));
const expect = chai.expect;
const fs = require('fs');

const RC = require('../../../RC');
const TestUtil = require('../../../../TestUtil');

describe('CPMapTest', function () {
    let cluster;
    let client;
    let map;
    const testFactory = new TestUtil.TestFactory();

    before(async function () {
        TestUtil.markEnterprise(this);
        if (!TestUtil.isEnterprise()) {
            return;
        }
        cluster = await testFactory.createClusterForParallelTests(null,
            fs.readFileSync(__dirname + '/hazelcast_cpsubsystem.xml', 'utf8'));
        const members = await Promise.all([
            RC.startMember(cluster.id),
            RC.startMember(cluster.id),
            RC.startMember(cluster.id)
        ]);
        client = await testFactory.newHazelcastClientForParallelTests({
            clusterName: cluster.id
        }, members);
        map = await client.getCPSubsystem().getMap('cpmap-' + TestUtil.randomString());
    });

    after(async function () {
        await testFactory.shutdownAll();
    });

    it('should create CP Map with respect to given CP group', async function () {
        const key = 'key-' + TestUtil.randomString();
        const mapInAnotherGroup = await client.getCPSubsystem().getMap('cpmap@mygroup');

        await mapInAnotherGroup.set(key, 42);
        let value = await mapInAnotherGroup.get(key);
        expect(value).to.be.equal(42);

        value = await map.get(key);
        expect(value).to.be.null;
    });

    it('get: should return null when value not set yet', async function () {
        const key = 'key-' + TestUtil.randomString();
        const value = await map.get(key);
        expect(value).to.be.null;
    });

    it('set/get: should store and retrieve string value', async function () {
        const key = 'key-' + TestUtil.randomString();
        await map.set(key, 'foo');
        const value = await map.get(key);
        expect(value).to.be.equal('foo');
    });

    it('set/get: should store and retrieve object value', async function () {
        const key = 'key-' + TestUtil.randomString();
        await map.set(key, { foo: 'bar' });
        const value = await map.get(key);
        expect(value).to.be.deep.equal({ foo: 'bar' });
    });

    it('put: should return old value and set new one', async function () {
        const key = 'key-' + TestUtil.randomString();
        let value = await map.put(key, 'foo');
        expect(value).to.be.null;

        value = await map.put(key, 'bar');
        expect(value).to.be.equal('foo');

        value = await map.get(key);
        expect(value).to.be.equal('bar');
    });

    it('putIfAbsent: should store value when key absent and return null', async function () {
        const key = 'key-' + TestUtil.randomString();
        let value = await map.putIfAbsent(key, 'foo');
        expect(value).to.be.null;

        value = await map.get(key);
        expect(value).to.be.equal('foo');
    });

    it('putIfAbsent: should return existing value and not overwrite when key present', async function () {
        const key = 'key-' + TestUtil.randomString();
        await map.set(key, 'first');

        let value = await map.putIfAbsent(key, 'second');
        expect(value).to.be.equal('first');

        value = await map.get(key);
        expect(value).to.be.equal('first');
    });

    it('remove: should return null when key absent', async function () {
        const key = 'key-' + TestUtil.randomString();
        const value = await map.remove(key);
        expect(value).to.be.null;
    });

    it('remove: should remove stored value and return it', async function () {
        const key = 'key-' + TestUtil.randomString();
        await map.set(key, 'foo');

        let value = await map.remove(key);
        expect(value).to.be.equal('foo');

        value = await map.get(key);
        expect(value).to.be.null;
    });

    it('delete: should remove stored value', async function () {
        const key = 'key-' + TestUtil.randomString();
        await map.set(key, 'foo');

        await map.delete(key);

        const value = await map.get(key);
        expect(value).to.be.null;
    });

    it('compareAndSet: should not succeed on expected value mismatch', async function () {
        const key = 'key-' + TestUtil.randomString();
        await map.set(key, 'foo');

        const result = await map.compareAndSet(key, 42, 'bar');
        expect(result).to.be.false;
    });

    it('compareAndSet: should succeed on expected value match', async function () {
        const key = 'key-' + TestUtil.randomString();
        await map.set(key, 'foo');

        const result = await map.compareAndSet(key, 'foo', 'bar');
        expect(result).to.be.true;

        const value = await map.get(key);
        expect(value).to.be.equal('bar');
    });
});
