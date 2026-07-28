import {StyleSheet} from 'react-native';

export const colors = {
  bg: '#050505',
  card: '#0d0d0d',
  accent: '#ff8a1c',
  text: '#ff8a1c',
  meta: '#aaa',
};

export const commonStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: 16,
  },
  title: {
    color: colors.text,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  label: {
    color: colors.text,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: '#000',
    color: colors.accent,
    padding: 10,
    marginBottom: 12,
  },
  button: {
    borderWidth: 1,
    borderColor: colors.accent,
    padding: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.accent,
  },
  card: {
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.card,
    padding: 12,
    marginBottom: 12,
  },
  cardTitle: {
    color: colors.accent,
    fontSize: 16,
    marginBottom: 4,
  },
  cardMeta: {
    color: colors.meta,
    fontSize: 12,
  },
  message: {
    color: colors.accent,
    marginTop: 12,
  },
  nav: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  navItem: {
    borderWidth: 1,
    borderColor: colors.accent,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  navText: {
    color: colors.accent,
  },
});
