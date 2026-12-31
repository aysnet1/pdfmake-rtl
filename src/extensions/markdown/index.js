import parseHtml from '../html/parser-dom.js';
import createMarkdown from './factory.js';

export default createMarkdown(parseHtml);
