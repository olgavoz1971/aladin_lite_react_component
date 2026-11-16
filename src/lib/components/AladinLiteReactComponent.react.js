import React, { Component } from "react";
import PropTypes from 'prop-types';

// Direct HiPS URL (not a CDS survey id). v2 would otherwise fetch tiles from
// alasky.u-strasbg.fr, which this machine often cannot resolve.
const ALADIN_LITE_SURVEY = 'https://hips.china-vo.org/m/CDS_P_DSS2_color';

function packageAssetUrl(filename) {
    const scripts = document.getElementsByTagName('script');
    for (let i = 0; i < scripts.length; i += 1) {
        const src = scripts[i].src || '';
        if (src.indexOf('/aladin_lite_react_component/') !== -1) {
            return `${src.split('/').slice(0, -1).join('/')}/${filename}`;
        }
    }
    return `/_dash-component-suites/aladin_lite_react_component/${filename}`;
}

function loadCss(href) {
    if (document.querySelector(`link[data-aladin-lite-css="1"]`)) {
        return;
    }
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.setAttribute('data-aladin-lite-css', '1');
    document.head.appendChild(link);
}

function loadScript(src) {
    return new Promise((resolve, reject) => {
        const existing = document.querySelector(`script[src="${src}"]`);
        if (existing) {
            if (existing.getAttribute('data-loaded') === '1') {
                resolve();
                return;
            }
            existing.addEventListener('load', () => resolve());
            existing.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)));
            return;
        }
        const script = document.createElement('script');
        script.src = src;
        script.async = false;
        script.onload = () => {
            script.setAttribute('data-loaded', '1');
            resolve();
        };
        script.onerror = () => reject(new Error(`Failed to load ${src}`));
        document.head.appendChild(script);
    });
}

function loadAladinLite() {
    if (window.A && typeof window.A.aladin === 'function') {
        return Promise.resolve();
    }
    if (!window.__aladinLiteReady) {
        window.__aladinLiteReady = Promise.resolve()
            .then(() => {
                loadCss(packageAssetUrl('aladin.min.css'));
                if (window.jQuery) {
                    return undefined;
                }
                return loadScript(packageAssetUrl('jquery-1.12.4.min.js'));
            })
            .then(() => loadScript(packageAssetUrl('aladin.min.js')))
            .then(() => {
                if (!window.A || typeof window.A.aladin !== 'function') {
                    throw new Error('Aladin Lite v2 did not publish A.aladin');
                }
            });
    }
    return window.__aladinLiteReady;
}

class AladinLiteReactComponent extends Component {
    constructor(props) {
        super(props);
        this.scriptLoaded = this.scriptLoaded.bind(this);
        this.handleStarClick = this.handleStarClick.bind(this);
        this.handleFieldClick = this.handleFieldClick.bind(this);
        this.handleDoubleClick = this.handleDoubleClick.bind(this);
        this.state = {
            aladinInstance: null,
            catalog: null,
            selectedStar: null
        };
    }

    componentDidMount() {
        this._mounted = true;
        loadAladinLite().then(() => {
            if (this._mounted) {
                this.scriptLoaded();
            }
        }).catch((error) => {
            console.error('Aladin Lite failed to start', error);
        });
    }

    componentWillUnmount() {
        this._mounted = false;
    }

    componentDidUpdate(prevProps) {
        if (this.state.aladinInstance) {
            if (prevProps.target !== this.props.target) {
                this.state.aladinInstance.gotoObject(this.props.target);
            }
            if (prevProps.fov !== this.props.fov) {
                this.state.aladinInstance.setFoV(this.props.fov);
            }
            if (prevProps.stars !== this.props.stars) {
                this.updateCatalog();
            }

            if (prevProps.selectedStar !== this.props.selectedStar) {
                this.updateSelectedStar();
            }
        }
    }

    scriptLoaded() {
        const {target, fov, stars} = this.props;
        // A.imageLayer omits maxOrder; v2 then does Math.min(n, null) === 0
        // and draws no tiles at a typical Discovery FOV. DSS coloured is order 9.
        const survey = new HpxImageSurvey(
            'DSS-China',
            'DSS coloured China',
            ALADIN_LITE_SURVEY,
            'equatorial',
            9,
            {imgFormat: 'jpg'},
        );
        const params = {
            survey: survey,
            showReticle: true,
            showSimbadPointerControl: false,
            fov: fov,
            target: target,
            log: false,
        };
        let aladin = A.aladin('#aladin-lite-div', params);
        var cat = A.catalog({
                        name: 'Stars',
                        sourceSize: 12,
                        color: 'red',
                        shape: 'square',
                  });

        (stars || []).forEach(star => {
              cat.addSources([A.source(star.ra, star.dec, {name: star.name})]);
        });

        aladin.addCatalog(cat);
        cat.onClick = this.handleStarClick;
        aladin.on('click', this.handleFieldClick);

        this.setState({ catalog: cat });
        this.setState({ aladinInstance: aladin });
    }

    updateCatalog() {
        const { stars } = this.props;
        void stars;
    }

    updateSelectedStar() {
        const { selectedStar } = this.props;
        if (this.state.aladinInstance && selectedStar) {
            const sources = this.state.catalog.sources;
            var selectedSource = sources.find(source => source.data && source.data.name === selectedStar.name);
            if (this.state.selectedStar) {
                this.state.selectedStar.deselect();
                this.setState({ selectedStar: null })
            }
            if (selectedSource) {
                selectedSource.select();
                this.setState({ selectedStar: selectedSource });
            }
        }
    }


    handleFieldClick(event) {
        const { setProps } = this.props;

        if (setProps) {
            setProps({ clickedCoordinates: { ra: event.ra, dec: event.dec } });
        }
    }

    handleDoubleClick(event) {
        const { setProps } = this.props;

        if (setProps) {
            setProps({ doubleClickedCoordinates: { ra: event.ra, dec: event.dec } });
        }
    }


    handleStarClick(object) {
        const { setProps } = this.props;
        if (object && object.ra && object.dec && object.data.name) {
            const ra = object.ra;
            const dec = object.dec;
            const name = object.data.name
            if (setProps) {
                setProps({ selectedStar: { ra, dec, name } });
            }
        }
    }


    render() {
        const { width, height } = this.props;
        return (
            <div
                id='aladin-lite-div'
                style={{ width: `${width}px`, height: `${height}px` }}
            ></div>
        );
    }
}


AladinLiteReactComponent.defaultProps = {
    width: 500,
    height: 500,
    target: '03 47 00.00 +24 07 00.0',
    stars: [],
    fov: 2,
    selectedStar: null,
    clickedCoordinates: null,
    doubleClickedCoordinates: null,
};

AladinLiteReactComponent.propTypes = {
    /**
     * The ID used to identify this component in Dash callbacks.
     */
    id: PropTypes.string,

    /**
     * Aladin window width
     */
    width: PropTypes.number,

    /**
     * Aladin window height
     */
    height: PropTypes.number,

    /**
     * The target to display.
     */
    target: PropTypes.string,

    /**
     * The FOV of the display.
     */
    fov: PropTypes.number,

    /**
     * list of Marked objects.
     */
    stars: PropTypes.arrayOf(PropTypes.shape({
        ra: PropTypes.number.isRequired,
        dec: PropTypes.number.isRequired,
        name: PropTypes.string
    })),

    selectedStar: PropTypes.shape({
        ra: PropTypes.number,
        dec: PropTypes.number,
        name: PropTypes.string,
    }),

    clickedCoordinates: PropTypes.shape({
        ra: PropTypes.number.isRequired,
        dec: PropTypes.number.isRequired,
    }),

    doubleClickedCoordinates: PropTypes.shape({
        ra: PropTypes.number.isRequired,
        dec: PropTypes.number.isRequired,
    }),

    setProps: PropTypes.func
};

export default AladinLiteReactComponent;
