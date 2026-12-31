const MAX_REDIRECTS = 20;

/**
 * Downloads an URL. In Node.js every redirect is followed by hand, so that the access policy is checked
 * before each request and the caller's headers never leave the origin they were meant for.
 *
 * @param {string} url
 * @param {object} headers
 * @param {(url: string) => void} validateUrlAccessPolicy
 * @returns {Promise<ArrayBuffer>}
 */
async function fetchUrl(url, headers, validateUrlAccessPolicy) {
	const initialOrigin = new URL(url).origin;
	let currentUrl = url;

	for (let i = 0; i <= MAX_REDIRECTS; i++) {
		validateUrlAccessPolicy(currentUrl);

		try {
			const isSameOrigin = new URL(currentUrl).origin === initialOrigin;
			let response = await fetch(currentUrl, { headers: isSameOrigin ? headers : {}, redirect: 'manual' });

			if (response.status >= 300 && response.status < 400) {
				const location = response.headers.get('location');
				if (!location) {
					throw new Error('Redirect response is missing the Location header');
				}
				currentUrl = new URL(location, currentUrl).href;
				continue;
			}

			// browsers hide the target of a manual redirect, only the final URL can be checked there
			if (response.type === 'opaqueredirect') {
				response = await fetch(currentUrl, { headers });
				validateUrlAccessPolicy(response.url);
			}

			if (!response.ok) {
				throw new Error(`Failed to fetch (status code: ${response.status}, url: "${currentUrl}")`);
			}

			return await response.arrayBuffer();
		} catch (error) {
			throw new Error(`Network request failed (url: "${currentUrl}", error: ${error.message})`, { cause: error });
		}
	}

	throw new Error(`Network request failed (url: "${url}", error: Too many redirects)`);
}

class URLResolver {
	/**
	 * @param {object} fs virtual file system which stores the downloaded files
	 * @param {?(url: string) => boolean} urlAccessPolicy
	 */
	constructor(fs, urlAccessPolicy = null) {
		this.fs = fs;
		this.urlAccessPolicy = urlAccessPolicy;
		this.resolving = {};
	}

	/**
	 * @param {string} url
	 */
	validateUrlAccessPolicy(url) {
		if (this.urlAccessPolicy && this.urlAccessPolicy(url) !== true) {
			throw new Error(`Access to URL denied by URL access policy: ${url}`);
		}
	}

	resolve(url, headers = {}) {
		if (typeof url !== 'string') {
			return Promise.resolve(); // binary data, there is nothing to download
		}

		const resolveUrlInternal = async () => {
			if (url.toLowerCase().startsWith('https://') || url.toLowerCase().startsWith('http://')) {
				if (this.fs.existsSync(url)) {
					return; // url was downloaded earlier
				}
				const buffer = await fetchUrl(url, headers, checkedUrl => this.validateUrlAccessPolicy(checkedUrl));
				this.fs.writeFileSync(url, buffer);
			}
			// else cannot be resolved
		};

		if (!this.resolving[url]) {
			this.resolving[url] = resolveUrlInternal();
		}
		return this.resolving[url];
	}

	resolved() {
		return Promise.all(Object.values(this.resolving));
	}

}

export default URLResolver;
