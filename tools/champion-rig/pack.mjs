import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {reorder,quantize,textureCompress,resample,prune,dedup} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';import sharp from 'sharp';
import {EXTMeshoptCompression} from '@gltf-transform/extensions';
await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const d=await io.read(process.argv[2]);await d.transform(dedup(),resample({tolerance:2e-4}),reorder({encoder:MeshoptEncoder}),quantize({quantizePosition:14}),textureCompress({encoder:sharp,targetFormat:'webp',quality:84,resize:[2048,2048]}));
d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});await io.write(process.argv[3],d);
