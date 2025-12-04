import * as rdflib from 'rdflib';
import { SocialProfile } from './types';

export function generateRDF(profile: SocialProfile, baseUrl: string): string {
  const store = rdflib.graph();
  const FOAF = rdflib.Namespace('http://xmlns.com/foaf/0.1/');
  const RDF = rdflib.Namespace('http://www.w3.org/1999/02/22-rdf-syntax-ns#');

  const me = rdflib.sym(`${baseUrl}/#me`);

  // Type: Person
  store.add(me, RDF('type'), FOAF('Person'), me.doc());

  // Name
  if (profile.metadata.name) {
    store.add(me, FOAF('name'), rdflib.lit(profile.metadata.name), me.doc());
  }

  // Nickname
  if (profile.metadata.nickname) {
    store.add(me, FOAF('nick'), rdflib.lit(profile.metadata.nickname), me.doc());
  }

  // Email (mbox sha1sum is better for privacy, but keeping simple as requested)
  if (profile.metadata.email) {
    store.add(me, FOAF('mbox'), rdflib.sym(`mailto:${profile.metadata.email}`), me.doc());
  }

  // Homepage
  if (profile.metadata.homepage) {
    store.add(me, FOAF('homepage'), rdflib.sym(profile.metadata.homepage), me.doc());
  }
  
  // Serialize to Turtle
  // Target content type is text/turtle
  return rdflib.serialize(me.doc(), store, baseUrl, 'text/turtle') || '';
}