import './support/polyfills';
import {runDarkThemeDetector, stopDarkThemeDetector} from '../../src/inject/detector';
import {multiline, timeout} from './support/test-utils';

let container: HTMLElement;

beforeEach(() => {
    container = document.body;
    container.innerHTML = '';
});

afterEach(() => {
    stopDarkThemeDetector();
    container.innerHTML = '';
    document.documentElement.classList.remove('dark');
});

function fullPageGrid(pageStyle: string) {
    return multiline(
        '<style>',
        '    html, body { margin: 0; min-height: 100px; }',
        `    .page { position: fixed; inset: 0; display: grid; grid-template: repeat(4, 1fr) / repeat(4, 1fr); ${pageStyle} }`,
        '</style>',
        `<div class="page">${'<div></div>'.repeat(16)}</div>`,
    );
}

function detect(): boolean[] {
    const results: boolean[] = [];
    runDarkThemeDetector((hasDarkTheme) => results.push(hasDarkTheme), []);
    return results;
}

describe('DARK THEME DETECTOR', () => {
    it('should detect a dark wrapper over a transparent page', () => {
        container.innerHTML = fullPageGrid('background: rgb(0, 19, 25);');
        expect(detect()).toEqual([true]);
    });

    it('should ignore the default text color of empty transparent elements', () => {
        container.innerHTML = `${fullPageGrid('')}<style>body { background: black; }</style>`;
        expect(detect()).toEqual([true]);
    });

    it('should detect a dark theme applied after the first check', async () => {
        container.innerHTML = fullPageGrid('background: white;');
        const results = detect();
        expect(results).toEqual([false]);
        await timeout(100);
        (container.querySelector('.page') as HTMLElement).style.background = 'black';
        await timeout(1200);
        expect(results).toEqual([false, true]);
    });

    it('should detect a dark class added by a script later', async () => {
        container.innerHTML = fullPageGrid('background: white;');
        const results = detect();
        document.documentElement.classList.add('dark');
        await timeout(0);
        expect(results).toEqual([false, true]);
    });

    it('should keep a light page light after rechecks', async () => {
        container.innerHTML = fullPageGrid('background: white;');
        const results = detect();
        await timeout(1200);
        expect(results).toEqual([false]);
    });
});
