import React, { useState } from 'react';
import { StyleSheet, View, Image, Keyboard } from 'react-native';
import MapView, { Marker, Circle } from 'react-native-maps';
import {
    prepararEstacoes,
    estacoesProximas,
    exposicaoNoPonto,
    alcanceTorre,
} from '../utils/funcoes';
import dados from '../data/torres.json';
import Botoes from './Botoes';
import Tabela from './Tabela';

// Raio de busca de estações em volta do ponto clicado (m)
const RAIO_BUSCA_M = 5000;

// Pré-processa a base uma única vez (agrupamento por local + EIRP/Slim de cada transmissor),
// em vez de percorrer e recalcular as 54 mil linhas a cada toque no mapa.
const ESTACOES = prepararEstacoes(dados);

const REGIAO_INICIAL = {
    latitude: -14.235004,
    longitude: -51.92528,
    latitudeDelta: 30,
    longitudeDelta: 30,
};

const MapaScreen = () => {
    const [pontoClicado, setPontoClicado] = useState(null);
    const [estacoes, setEstacoes] = useState([]);       // estações próximas, cada uma com seus anéis
    const [exposicao, setExposicao] = useState(null);   // resultado no ponto clicado
    const [isTableVisible, setIsTableVisible] = useState(false);
    const [showMarkers, setShowMarkers] = useState(false);
    const [showCircles, setShowCircles] = useState(false);
    const [region, setRegion] = useState(REGIAO_INICIAL);
    const [isSearching, setIsSearching] = useState(false);

    const handleMapPress = ({ nativeEvent }) => {
        Keyboard.dismiss(); // tocar no mapa fecha o teclado
        if (!showMarkers) return; // espera o usuário escolher um município

        const { coordinate } = nativeEvent;
        const proximas = estacoesProximas(
            ESTACOES,
            coordinate.latitude,
            coordinate.longitude,
            RAIO_BUSCA_M
        );

        setPontoClicado(coordinate);
        setEstacoes(proximas.map(est => ({ ...est, aneis: alcanceTorre(est) })));
        setExposicao(exposicaoNoPonto(proximas, coordinate.latitude, coordinate.longitude));
        setIsTableVisible(true);

        setRegion({
            latitude: coordinate.latitude,
            longitude: coordinate.longitude,
            latitudeDelta: 0.1,
            longitudeDelta: 0.1,
        });
    };

    const renderAneis = () =>
        estacoes.map(est =>
            // do maior para o menor, para os anéis internos ficarem por cima
            [...est.aneis].reverse().map((anel, i) => {
                const [r, g, b, a] = anel.cor;
                return (
                    <Circle
                        key={`anel_${est.chave}_${i}`}
                        center={{ latitude: est.latitude, longitude: est.longitude }}
                        radius={anel.raio}
                        strokeWidth={1}
                        strokeColor={`rgba(${r},${g},${b},0.5)`}
                        fillColor={`rgba(${r},${g},${b},${a || 0.5})`}
                    />
                );
            })
        );

    const resetMapRegion = () => {
        setRegion(REGIAO_INICIAL);
        setPontoClicado(null);
        setEstacoes([]);
        setExposicao(null);
        setIsTableVisible(false);
        setShowMarkers(false);
        setShowCircles(false);
    };

    return (
        <View style={styles.container}>
            <MapView
                style={styles.map}
                region={region}
                onPress={handleMapPress}
                customMapStyle={[
                    { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
                    { featureType: 'poi.business', elementType: 'geometry', stylers: [{ visibility: 'off' }] },
                    { featureType: 'transit', elementType: 'geometry', stylers: [{ visibility: 'off' }] },
                    { featureType: 'building', elementType: 'geometry', stylers: [{ visibility: 'off' }] },
                ]}
            >
                {pontoClicado && (
                    <Marker
                        key="pontoClicado"
                        coordinate={pontoClicado}
                        title="Ponto analisado"
                        anchor={{ x: 0.255, y: 0.3 }}
                    >
                        <Image source={require('../assets/images/pessoa.png')} style={styles.icone} />
                    </Marker>
                )}

                {estacoes.map(est => (
                    <Marker
                        key={`est_${est.chave}`}
                        coordinate={{ latitude: est.latitude, longitude: est.longitude }}
                        title={est.entidades.join(' / ')}
                        description={`Endereço: ${est.endereco}${est.uf ? ' - ' + est.uf : ''} | ${est.transmissores.length} transmissor(es)`}
                        anchor={{ x: 0.255, y: 0.3 }}
                    >
                        <Image source={require('../assets/images/torre-de-comunicacao.png')} style={styles.icone} />
                    </Marker>
                ))}

                {pontoClicado && (
                    <Circle
                        center={pontoClicado}
                        radius={RAIO_BUSCA_M}
                        strokeWidth={1}
                        strokeColor="rgba(0,0,255,0.5)"
                        fillColor="rgba(66,135,245,0.2)"
                    />
                )}

                {showCircles && renderAneis()}
            </MapView>

            <View style={styles.legendWrapper}>
                {isTableVisible && <Tabela exposicao={exposicao} totalEstacoes={estacoes.length} />}
            </View>

            <Botoes
                updateMapRegion={setRegion}
                resetMapRegion={resetMapRegion}
                isSearching={isSearching}
                setIsSearching={setIsSearching}
                setShowMarkers={setShowMarkers}
                setShowCircles={setShowCircles}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    map: { flex: 1 },
    icone: { width: 30, height: 30 },
    legendWrapper: {
        position: 'absolute',
        top: 50,
        left: 10,
        backgroundColor: 'transparent',
        elevation: 0,
        zIndex: 1,
    },
});

export default MapaScreen;
