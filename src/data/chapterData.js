/**
 * chapterData.js
 *
 * Per-chapter data: video timestamp, transcript excerpt (simulating Transcript-API),
 * and 10 quiz questions per chapter.
 *
 * videoStartTime: seconds into the video where this chapter begins (for seekTo).
 * transcript: 100-word paragraph simulating content pulled from YouTube Transcript API.
 * questions: 10 MCQs generated from the transcript. `correct` is zero-indexed.
 */

export const chapterQuizData = {
    'react-fundamentals': [
        // ── Chapter 1: JSX & Components ────────────────────────────────────────
        {
            id: 1,
            title: 'JSX & Components',
            videoStartTime: 0,
            transcript: `JSX stands for JavaScript XML and is the syntax extension React uses. It allows you to write HTML-like markup directly in your JavaScript files. Under the hood, JSX gets compiled to React.createElement() calls by Babel. Every element in JSX must have a closing tag, and class attributes must be written as className. A React component is a JavaScript function that returns JSX. Components can be composed together to build complex UIs. They are the fundamental building blocks of every React application. Function components are now preferred over class components because they integrate seamlessly with React Hooks.`,
            questions: [
                { id: 'jsx-1', q: 'What does JSX compile down to?', options: ['HTML string', 'React.createElement() calls', 'document.createElement()', 'Virtual nodes'], correct: 1 },
                { id: 'jsx-2', q: 'How do you write a CSS class in JSX?', options: ['class="foo"', 'cssClass="foo"', 'className="foo"', 'style="foo"'], correct: 2 },
                { id: 'jsx-3', q: 'What must every JSX element have?', options: ['An id attribute', 'A closing tag', 'A className', 'A key prop'], correct: 1 },
                { id: 'jsx-4', q: 'Which tool compiles JSX to JavaScript?', options: ['Webpack', 'ESLint', 'Babel', 'TypeScript'], correct: 2 },
                { id: 'jsx-5', q: 'What is the fundamental building block of a React app?', options: ['Hooks', 'Reducers', 'Components', 'Stores'], correct: 2 },
                { id: 'jsx-6', q: 'A React component is essentially a:', options: ['Class', 'JavaScript function', 'HTML file', 'CSS rule'], correct: 1 },
                { id: 'jsx-7', q: 'Modern React favors which type of component?', options: ['Class components', 'Function components', 'Pure components', 'HOC components'], correct: 1 },
                { id: 'jsx-8', q: 'What must a React component return?', options: ['A string', 'A number', 'JSX', 'An object'], correct: 2 },
                { id: 'jsx-9', q: 'JSX stands for:', options: ['JavaScript XHR', 'JavaScript XML', 'Java Syntax eXtension', 'JSON XML'], correct: 1 },
                { id: 'jsx-10', q: 'Which allows components to compose together to build complex UIs?', options: ['Inheritance', 'Prop drilling', 'Composition', 'Redux'], correct: 2 },
            ],
        },
        // ── Chapter 2: Props & State ───────────────────────────────────────────
        {
            id: 2,
            title: 'Props & State',
            videoStartTime: 480,
            transcript: `Props are the mechanism for passing data from parent components to child components in React. They flow one direction — from parent to child — and are read-only inside the receiving component. A child cannot directly modify the props it receives. State, on the other hand, is data that lives inside a component and can change over time. When state changes, React re-renders the component automatically. The useState hook lets function components hold and update state. You call useState with an initial value and it returns an array with the current state value and a setter function. Never mutate state directly.`,
            questions: [
                { id: 'ps-1', q: 'Props flow from:', options: ['Child to parent', 'Parent to child', 'Sibling to sibling', 'Store to component'], correct: 1 },
                { id: 'ps-2', q: 'Can a child component directly modify its props?', options: ['Yes always', 'Only in class components', 'No, props are read-only', 'Only with useEffect'], correct: 2 },
                { id: 'ps-3', q: 'What hook is used to add state to a function component?', options: ['useReducer', 'useContext', 'useState', 'useRef'], correct: 2 },
                { id: 'ps-4', q: 'What does useState return?', options: ['The state value only', 'A setter only', '[value, setter] array', 'An object'], correct: 2 },
                { id: 'ps-5', q: 'When does React re-render a component?', options: ['On every prop access', 'When state changes', 'Every second', 'On mount only'], correct: 1 },
                { id: 'ps-6', q: 'State lives:', options: ['Globally in window', 'Inside the component', 'In the DOM', 'In localStorage'], correct: 1 },
                { id: 'ps-7', q: 'You should NEVER:', options: ['Use props', 'Set state', 'Mutate state directly', 'Render JSX'], correct: 2 },
                { id: 'ps-8', q: 'Props stand for:', options: ['Properties', 'Proposals', 'Prototypes', 'Parameters'], correct: 0 },
                { id: 'ps-9', q: 'What is the initial value passed to useState used for?', options: ['Final state', 'First render state', 'Reset state', 'Ref value'], correct: 1 },
                { id: 'ps-10', q: 'Data that changes over time in a component is called:', options: ['Props', 'Context', 'State', 'Attribute'], correct: 2 },
            ],
        },
        // ── Chapter 3: Event Handling ──────────────────────────────────────────
        {
            id: 3,
            title: 'Event Handling',
            videoStartTime: 1020,
            transcript: `Event handling in React follows a similar pattern to HTML but uses camelCase naming for event attributes. Instead of onclick you write onClick, and instead of onchange you write onChange. React uses synthetic events — a cross-browser wrapper around the browser's native events. You pass event handlers as functions rather than strings. You should avoid calling the function immediately; instead pass a reference. To prevent default browser behavior, call event.preventDefault(). Events bubble up in React just like in the DOM. Common events include onClick, onChange, onSubmit, onKeyDown, and onMouseEnter. Always clean up event listeners if you add them manually via useEffect.`,
            questions: [
                { id: 'ev-1', q: 'How is onClick written differently from HTML?', options: ['onclick', 'onClick (camelCase)', 'on-click', 'ONCLICK'], correct: 1 },
                { id: 'ev-2', q: 'What are React Synthetic Events?', options: ['Native DOM events', 'Server events', 'Cross-browser event wrappers', 'Redux actions'], correct: 2 },
                { id: 'ev-3', q: 'How do you pass an event handler in JSX?', options: ['As a string', 'As a function reference', 'By calling it', 'Via props.children'], correct: 1 },
                { id: 'ev-4', q: 'To prevent default browser behavior you call:', options: ['event.stop()', 'event.cancel()', 'event.preventDefault()', 'event.ignore()'], correct: 2 },
                { id: 'ev-5', q: 'Events in React:', options: ['Do not bubble', 'Bubble up like the DOM', 'Only fire once', 'Are asynchronous'], correct: 1 },
                { id: 'ev-6', q: 'Which is a common React event?', options: ['onPress', 'onTap', 'onSubmit', 'onEnterKey'], correct: 2 },
                { id: 'ev-7', q: 'For manually added event listeners, you should:', options: ['Never add them', 'Clean them up in useEffect', 'Use jQuery', 'Ignore them'], correct: 1 },
                { id: 'ev-8', q: 'Event attributes in React use:', options: ['kebab-case', 'snake_case', 'camelCase', 'UPPER_CASE'], correct: 2 },
                { id: 'ev-9', q: 'onClick={handleClick()} will:', options: ['Register correctly', 'Call immediately on render', 'Do nothing', 'Throw an error'], correct: 1 },
                { id: 'ev-10', q: 'onChange is commonly used with:', options: ['Buttons', 'Images', 'Input fields', 'Tables'], correct: 2 },
            ],
        },
        // ── Chapter 4: Conditional Rendering ──────────────────────────────────
        {
            id: 4,
            title: 'Conditional Rendering',
            videoStartTime: 1620,
            transcript: `Conditional rendering in React allows you to render different components or elements based on certain conditions. You can use if/else statements, the ternary operator, or the logical AND (&&) operator inside JSX. The ternary is great for inline conditions: condition ? <A /> : <B />. The && operator short-circuits when the condition is false, rendering nothing. Be careful with the && operator when the left side is 0, as React will render the number 0. You can also return null from a component to render nothing at all. Showing or hiding components this way is the React way — not CSS display:none.`,
            questions: [
                { id: 'cr-1', q: 'Which is used for inline conditional rendering in JSX?', options: ['switch', 'if', 'Ternary operator', 'for loop'], correct: 2 },
                { id: 'cr-2', q: 'What does returning null from a component do?', options: ['Crashes it', 'Renders nothing', 'Shows an error', 'Renders empty div'], correct: 1 },
                { id: 'cr-3', q: 'The && operator short-circuits when:', options: ['Condition is true', 'Condition is false', 'State changes', 'Props are null'], correct: 1 },
                { id: 'cr-4', q: 'What is rendered if the left side of && is 0?', options: ['Nothing', 'false', 'The number 0', 'undefined'], correct: 2 },
                { id: 'cr-5', q: 'React\'s preferred way to show/hide elements is:', options: ['CSS display:none', 'Conditional rendering', 'opacity:0', 'visibility:hidden'], correct: 1 },
                { id: 'cr-6', q: 'Which renders <A /> or <B /> based on a condition?', options: ['if/else only', 'switch', 'condition ? <A /> : <B />', '&&'], correct: 2 },
                { id: 'cr-7', q: 'Conditional rendering is based on:', options: ['User agent', 'CSS media queries', 'JavaScript conditions', 'HTML attributes'], correct: 2 },
                { id: 'cr-8', q: 'To render nothing without returning null you can use:', options: ['<Empty />', '&&', '<Fragment />', '<Null />'], correct: 1 },
                { id: 'cr-9', q: 'Which operator is best for longer blocks of conditional JSX?', options: ['&&', 'Ternary', 'if/else outside JSX', '||'], correct: 2 },
                { id: 'cr-10', q: 'Conditional rendering allows you to:', options: ['Style elements', 'Render different UI based on state/props', 'Animate', 'Fetch data'], correct: 1 },
            ],
        },
        // ── Chapter 5: Lists & Keys ────────────────────────────────────────────
        {
            id: 5,
            title: 'Lists & Keys',
            videoStartTime: 2280,
            transcript: `Rendering lists in React is done using the JavaScript Array.map() method inside JSX. Each element in the rendered list must have a unique key prop. React uses keys to efficiently determine which items have changed, added, or removed. Keys must be unique among siblings but do not need to be globally unique. Avoid using the array index as a key when the list order may change, as this can cause bugs. The key prop is special and not accessible via props inside the child component. If you need the index, pass it separately as a regular prop. The key should ideally be a stable, unique ID from your data.`,
            questions: [
                { id: 'lk-1', q: 'Which JS method is commonly used to render lists in React?', options: ['forEach', 'filter', 'map', 'reduce'], correct: 2 },
                { id: 'lk-2', q: 'Why does React require a key prop on list items?', options: ['For styling', 'To animate', 'To efficiently track changes', 'For accessibility'], correct: 2 },
                { id: 'lk-3', q: 'Keys must be unique:', options: ['Globally', 'Among siblings', 'Across the app', 'In the database'], correct: 1 },
                { id: 'lk-4', q: 'Using an array index as a key is problematic when:', options: ['The list is short', 'The list order changes', 'Items have a name', 'Keys are strings'], correct: 1 },
                { id: 'lk-5', q: 'Can a child component access the key prop?', options: ['Yes via props.key', 'No, key is special', 'Only in class components', 'Via useRef'], correct: 1 },
                { id: 'lk-6', q: 'The ideal key value is:', options: ['Array index', 'Random number', 'Stable unique ID from data', 'Component name'], correct: 2 },
                { id: 'lk-7', q: 'React uses keys to determine which items have:', options: ['Been styled', 'Changed, added, or removed', 'Been animated', 'Been exported'], correct: 1 },
                { id: 'lk-8', q: 'To pass the index to a child you should:', options: ['Use key={index}', 'Pass it as a separate regular prop', 'Use context', 'Use ref'], correct: 1 },
                { id: 'lk-9', q: 'Duplicate keys cause:', options: ['Better performance', 'Bugs and unexpected renders', 'Nothing', 'Compiler errors'], correct: 1 },
                { id: 'lk-10', q: 'The .map() function in JSX must return:', options: ['An object', 'Undefined', 'JSX elements', 'Arrays only'], correct: 2 },
            ],
        },
        // ── Chapter 6: useEffect & Lifecycle ──────────────────────────────────
        {
            id: 6,
            title: 'useEffect & Lifecycle',
            videoStartTime: 3000,
            transcript: `The useEffect hook replaces lifecycle methods in function components. It runs after the component renders. The dependency array controls when the effect re-runs: an empty array means it runs once on mount, specific values mean it runs when those values change, and no array means it runs after every render. Always return a cleanup function from useEffect to avoid memory leaks. You use useEffect for side effects like data fetching, subscriptions, or manually changing the DOM. Do not call hooks inside conditions or loops — always call them at the top level of your component. React 18 introduced StrictMode double-invoking effects in development.`,
            questions: [
                { id: 'ue-1', q: 'useEffect runs:', options: ['Before render', 'After render', 'During render', 'On state read'], correct: 1 },
                { id: 'ue-2', q: 'An empty dependency array [] means the effect runs:', options: ['Every render', 'Only on unmount', 'Once on mount', 'Never'], correct: 2 },
                { id: 'ue-3', q: 'To clean up subscriptions you should:', options: ['Use useState', 'Return a function from useEffect', 'Call clearEffect()', 'Use useRef'], correct: 1 },
                { id: 'ue-4', q: 'useEffect replaces which class lifecycle methods?', options: ['render', 'constructor', 'componentDidMount/Update/Unmount', 'shouldComponentUpdate'], correct: 2 },
                { id: 'ue-5', q: 'No dependency array means the effect:', options: ['Never runs', 'Runs once', 'Runs after every render', 'Pauses rendering'], correct: 2 },
                { id: 'ue-6', q: 'You should NOT call hooks:', options: ['At top level', 'In function components', 'Inside conditions or loops', 'In JSX'], correct: 2 },
                { id: 'ue-7', q: 'Which is a valid use of useEffect?', options: ['Inline styles', 'Event delegation', 'Data fetching', 'Prop passing'], correct: 2 },
                { id: 'ue-8', q: 'React 18 StrictMode double-invokes effects to:', options: ['Speed up renders', 'Detect side effect bugs', 'Test cleanup', 'Reduce memory'], correct: 1 },
                { id: 'ue-9', q: 'Failing to clean up effects can cause:', options: ['Faster renders', 'Memory leaks', 'Type errors', 'Missing props'], correct: 1 },
                { id: 'ue-10', q: 'Which describes the "dependency array" in useEffect?', options: ['List of imports', 'Values that trigger re-run when changed', 'Props list', 'State keys'], correct: 1 },
            ],
        },
        // ── Chapter 7: Custom Hooks ────────────────────────────────────────────
        {
            id: 7,
            title: 'Custom Hooks',
            videoStartTime: 3720,
            transcript: `Custom hooks are JavaScript functions whose names start with "use" and that can call other hooks. They allow you to extract and reuse stateful logic across multiple components without changing the component hierarchy. Custom hooks are not shared across components — each component using the hook gets its own isolated copy of the state. They can call useState, useEffect, useCallback, and any other hook. Custom hooks let you separate concerns clearly, making components lighter and logic more testable. Popular examples include useFetch for data fetching, useLocalStorage for persistence, and useDebounce for input debouncing. They promote DRY principles in React development.`,
            questions: [
                { id: 'ch-1', q: 'Custom hooks must start with:', options: ['"get"', '"use"', '"hook"', '"custom"'], correct: 1 },
                { id: 'ch-2', q: 'Custom hooks can call:', options: ['Nothing', 'Only React.render', 'Other hooks', 'Only useState'], correct: 2 },
                { id: 'ch-3', q: 'State in a custom hook is:', options: ['Shared globally', 'Isolated per component using it', 'Stored in Redux', 'Persistent'], correct: 1 },
                { id: 'ch-4', q: 'Custom hooks help with:', options: ['CSS styling', 'Reusing stateful logic', 'Server-side rendering', 'Bundle size'], correct: 1 },
                { id: 'ch-5', q: 'A common custom hook example is:', options: ['useStyling', 'useFetch', 'useMarkup', 'useHTML'], correct: 1 },
                { id: 'ch-6', q: 'Custom hooks promote:', options: ['WET code', 'DRY principles', 'Global state', 'Server rendering'], correct: 1 },
                { id: 'ch-7', q: 'Custom hooks change the component hierarchy?', options: ['Yes', 'No', 'Only when shared', 'Depends on usage'], correct: 1 },
                { id: 'ch-8', q: 'useFetch is an example of a hook that:', options: ['Manages routing', 'Fetches data', 'Styles components', 'Handles events'], correct: 1 },
                { id: 'ch-9', q: 'useDebounce is useful for:', options: ['Fetching', 'Input debouncing', 'Animation', 'Routing'], correct: 1 },
                { id: 'ch-10', q: 'Custom hooks are:', options: ['React built-ins', 'User-defined functions that can use hooks', 'Components', 'HOCs'], correct: 1 },
            ],
        },
        // ── Chapter 8: Context API ────────────────────────────────────────────
        {
            id: 8,
            title: 'Context API',
            videoStartTime: 4440,
            transcript: `The Context API solves prop drilling — the problem of passing props through many levels of component trees. You create a context with React.createContext() providing a default value. A Context Provider wraps part of your component tree and makes the context value available to any descendant. Consumers of the context use the useContext hook to access the value. Whenever the context value changes, all consumers re-render. Context is great for global state like the current user, theme, or language. It should be used sparingly as overuse can make the app harder to reason about. For complex state, combine Context with useReducer.`,
            questions: [
                { id: 'ca-1', q: 'Context solves:', options: ['CSS specificity', 'Performance', 'Prop drilling', 'Event bubbling'], correct: 2 },
                { id: 'ca-2', q: 'You create a context with:', options: ['new Context()', 'React.createContext()', 'useContext()', 'createStore()'], correct: 1 },
                { id: 'ca-3', q: 'Which hook consumes a context value?', options: ['useState', 'useReducer', 'useContext', 'useRef'], correct: 2 },
                { id: 'ca-4', q: 'When context value changes, its consumers:', options: ['Stay the same', 'Unmount', 'Re-render', 'Throw an error'], correct: 2 },
                { id: 'ca-5', q: 'Context is ideal for:', options: ['Local component state', 'Global state like theme or user', 'Animations', 'Routing'], correct: 1 },
                { id: 'ca-6', q: 'A Context Provider:', options: ['Fetches data', 'Wraps part of the tree and provides the value', 'Styles children', 'Handles events'], correct: 1 },
                { id: 'ca-7', q: 'Overusing Context can make the app:', options: ['Faster', 'Easier to understand', 'Harder to reason about', 'Fully global'], correct: 2 },
                { id: 'ca-8', q: 'For complex state, combine Context with:', options: ['useState', 'useEffect', 'useReducer', 'useRef'], correct: 2 },
                { id: 'ca-9', q: 'What does React.createContext() accept?', options: ['A component', 'A default value', 'A reducer', 'An array'], correct: 1 },
                { id: 'ca-10', q: 'Not all components need context — it should be used:', options: ['Everywhere', 'Sparingly', 'Only in class components', 'Only for routing'], correct: 1 },
            ],
        },
    ],
};
