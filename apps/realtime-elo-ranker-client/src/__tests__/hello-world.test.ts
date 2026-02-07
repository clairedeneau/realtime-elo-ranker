import { helloWorld } from '../path/to/your/helloWorldFunction';

test('hello world functionality', () => {
	expect(helloWorld()).toBe('Hello, World!');
});