import parseHtml from '../html/parser-node.js';
import createMarkdown from './factory.js';

export default createMarkdown(parseHtml);
